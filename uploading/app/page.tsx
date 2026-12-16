import type { Metadata } from "next";
import { ReleaseForm } from "./release-form";

export const metadata: Metadata = { title: "Add a release" };

export default function UploadPage() {
  return (
    <main className="upload-shell">
      <header className="upload-header">
        <a className="upload-wordmark" href="https://kaxxynaero.darakutech.name.ng/">Kaxxy_naero<span>.</span></a>
        <span className="upload-status"><i aria-hidden="true" /> RELEASE DESK</span>
      </header>

      <section className="upload-main">
        <div className="upload-intro">
          <p className="eyebrow">Independent artist / Release desk</p>
          <h1>Put the next<br />release <em>in motion.</em></h1>
          <p>Add the release details and pre-save destination. A successful submission appears on the public Upcoming page.</p>
        </div>
        <ReleaseForm />
      </section>
      <footer className="upload-footer"><span>PRIVATE PUBLISHING TOOL</span><span>BLACK / RED / WHITE</span></footer>
    </main>
  );
}
