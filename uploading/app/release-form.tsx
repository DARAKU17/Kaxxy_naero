"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

type ReleaseType = "Single" | "EP" | "Album";
type UpcomingRelease = {
  slug: string;
  title: string;
  artists: string[];
  type: ReleaseType;
  releaseDate?: string;
  description?: string;
  artwork?: { src: `${string}.webp`; alt: string };
  preSaveLink?: string;
};

const releaseApi = process.env.NEXT_PUBLIC_RELEASE_API_URL || "https://kaxxynaero.darakutech.name.ng/api/upcoming";

function makeSlug(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function isWebUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

async function convertToWebp(file: File) {
  if (file.size > 15_000_000) throw new Error("Choose an artwork file smaller than 15 MB.");
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file for the artwork.");

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / bitmap.width, 2400 / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("This browser could not prepare the artwork image.");
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const quality of [0.9, 0.8, 0.7]) {
    const webp = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("The artwork could not be converted."));
      }, "image/webp", quality);
    });
    if (webp.type !== "image/webp") throw new Error("This browser cannot convert artwork to WebP.");
    if (webp.size <= 5_000_000) return webp;
  }

  throw new Error("The converted artwork is still too large. Choose a smaller image.");
}

export function ReleaseForm() {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [artistsText, setArtistsText] = useState("Kaxxy_naero");
  const [type, setType] = useState<ReleaseType>("Single");
  const [releaseDate, setReleaseDate] = useState("");
  const [description, setDescription] = useState("");
  const [artworkFile, setArtworkFile] = useState<File | null>(null);
  const [webpArtwork, setWebpArtwork] = useState<Blob | null>(null);
  const [artworkPreview, setArtworkPreview] = useState("");
  const previewUrlRef = useRef("");
  const conversionIdRef = useRef(0);
  const [preSaveLink, setPreSaveLink] = useState("");
  const [adminToken, setAdminToken] = useState("");
  const [savedRelease, setSavedRelease] = useState<UpcomingRelease | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  async function handleArtworkChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    const conversionId = ++conversionIdRef.current;
    setArtworkFile(null);
    setWebpArtwork(null);
    setError("");
    setMessage("");
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }
    setArtworkPreview("");

    if (!file) return;
    if (file.size > 15_000_000) {
      setError("Choose an artwork file smaller than 15 MB.");
      event.target.value = "";
      return;
    }

    setArtworkFile(file);
    setMessage("Converting artwork to WebP…");
    try {
      const webp = await convertToWebp(file);
      if (conversionId !== conversionIdRef.current) return;
      const previewUrl = URL.createObjectURL(webp);
      previewUrlRef.current = previewUrl;
      setWebpArtwork(webp);
      setArtworkPreview(previewUrl);
      setMessage("Artwork is converted to WebP and ready to upload.");
    } catch (conversionError) {
      if (conversionId !== conversionIdRef.current) return;
      setArtworkFile(null);
      setMessage("");
      setError(conversionError instanceof Error ? conversionError.message : "The artwork could not be converted to WebP.");
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSavedRelease(null);

    const artists = artistsText.split(",").map((artist) => artist.trim()).filter(Boolean);
    if (!artists.length) {
      setError("Add at least one artist credit.");
      return;
    }
    if (preSaveLink && !isWebUrl(preSaveLink)) {
      setError("The pre-save destination needs a valid HTTP or HTTPS URL.");
      return;
    }
    if (artworkFile && !webpArtwork) {
      setError("Wait for the artwork to finish converting to WebP.");
      return;
    }

    const release: UpcomingRelease = {
      slug: makeSlug(slug.trim() || title),
      title: title.trim(),
      artists,
      type,
      ...(releaseDate ? { releaseDate } : {}),
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(preSaveLink.trim() ? { preSaveLink: preSaveLink.trim() } : {}),
    };

    if (!release.slug) {
      setError("Add a title to create a release slug.");
      return;
    }

    setBusy(true);
    try {
      setMessage(artworkFile ? "Publishing release and WebP artwork…" : "Publishing release…");
      const formData = new FormData();
      formData.set("release", JSON.stringify({
        ...release,
        ...(artworkFile ? { artworkAlt: `${title.trim()} cover artwork` } : {}),
      }));
      if (webpArtwork) formData.set("artwork", webpArtwork, `${release.slug}.webp`);
      const response = await fetch(releaseApi, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
        body: formData,
      });
      const result = await response.json() as { error?: string; release?: UpcomingRelease };
      if (!response.ok) {
        const messages: Record<string, string> = {
          release_storage_not_configured: "The artist site’s release storage has not been configured yet.",
          release_admin_not_configured: "The artist site’s publishing key has not been configured yet.",
          release_storage_unavailable: "Release storage is unavailable. Check the D1 binding and migration setup.",
          artwork_storage_not_configured: "Artwork storage has not been configured on the artist site yet.",
          artwork_must_be_webp: "The uploader could not prepare a WebP file.",
          unauthorized: "That publishing key was not accepted.",
          slug_already_exists: "That release slug is already in use. Choose a different one.",
          invalid_release_details: "Check the release title and artist credits.",
        };
        throw new Error(messages[result.error ?? ""] ?? "The release could not be added. Please try again.");
      }

      const saved = result.release ?? release;
      setSavedRelease(saved);
      setMessage(`${saved.title} has been added to the public Upcoming page.`);
      setAdminToken("");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "The release could not be added. Please try again.");
      setMessage("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="release-form-layout">
      <form className="release-form" onSubmit={handleSubmit}>
        <div className="release-form-heading">
          <p className="eyebrow">Release details</p>
          <h2>Build an entry.</h2>
          <p>Fields marked with an asterisk are required. The pre-save button will use the URL you enter here.</p>
        </div>

        <div className="release-fields">
          <label className="release-field release-field-wide">
            <span>Release title <b>*</b></span>
            <input required maxLength={160} value={title} onChange={(event) => {
              const value = event.target.value;
              setTitle(value);
              if (!slugEdited) setSlug(makeSlug(value));
            }} placeholder="Release title" />
          </label>

          <label className="release-field">
            <span>Slug <b>*</b></span>
            <input required maxLength={100} value={slug} onChange={(event) => {
              setSlug(event.target.value);
              setSlugEdited(true);
            }} placeholder="release-title" />
          </label>

          <label className="release-field">
            <span>Release type</span>
            <select value={type} onChange={(event) => setType(event.target.value as ReleaseType)}>
              <option>Single</option>
              <option>EP</option>
              <option>Album</option>
            </select>
          </label>

          <label className="release-field release-field-wide">
            <span>Artists <b>*</b></span>
            <input required value={artistsText} onChange={(event) => setArtistsText(event.target.value)} placeholder="Separate multiple artists with commas" />
            <small>Separate artist credits with commas.</small>
          </label>

          <label className="release-field">
            <span>Release date</span>
            <input type="date" value={releaseDate} onChange={(event) => setReleaseDate(event.target.value)} />
          </label>

          <label className="release-field release-field-wide">
            <span>Short note</span>
            <textarea maxLength={1200} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Optional release description" />
          </label>

          <label className="release-field release-field-wide">
            <span>Artwork file</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleArtworkChange} />
            <small>JPEG, PNG, or WebP. The uploader converts it to WebP before uploading.</small>
          </label>

          <label className="release-field release-field-wide">
            <span>Pre-save URL</span>
            <input type="url" maxLength={2048} value={preSaveLink} onChange={(event) => setPreSaveLink(event.target.value)} placeholder="https://…" />
          </label>

          <label className="release-field release-field-wide">
            <span>Publishing key <b>*</b></span>
            <input required type="password" autoComplete="current-password" value={adminToken} onChange={(event) => setAdminToken(event.target.value)} placeholder="Enter the release publishing key" />
            <small>The key is used for this submission and cleared after a successful save.</small>
          </label>
        </div>

        {error && <p className="release-feedback release-feedback-error" role="alert">{error}</p>}
        {message && <p className="release-feedback release-feedback-success" role="status">{message}</p>}
        <button className="upload-button release-submit" type="submit" disabled={busy}>
          {busy ? "Adding release…" : "Add to upcoming releases"}<span aria-hidden="true">↗</span>
        </button>
      </form>

      <aside className="release-preview" aria-live="polite">
        <p className="eyebrow">Publishing state</p>
        {savedRelease ? (
          <>
            {savedRelease.artwork && <img className="release-preview-art" src={savedRelease.artwork.src} alt={savedRelease.artwork.alt} />}
            <h2>{savedRelease.title}</h2>
            <p>{savedRelease.artists.join(" · ")} · {savedRelease.type}</p>
            <p className="release-feedback-success">Saved to the artist site.</p>
            {savedRelease.preSaveLink && <a className="release-preview-link" href={savedRelease.preSaveLink} target="_blank" rel="noopener noreferrer">Open pre-save destination ↗</a>}
          </>
        ) : (
          <div className="release-preview-empty">
            {artworkPreview ? <img className="release-preview-art" src={artworkPreview} alt="Selected release artwork preview" /> : <span aria-hidden="true">✳</span>}
            <p>{artworkPreview ? "Artwork preview is WebP and ready to upload." : "A release appears here after the site confirms it has been saved."}</p>
          </div>
        )}
      </aside>
    </div>
  );
}
