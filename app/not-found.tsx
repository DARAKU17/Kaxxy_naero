import Link from "next/link";

export default function NotFound() { return <section className="page not-found"><p className="eyebrow">404</p><h1>This page is off record.</h1><p>The link may be incomplete or the release has not been published.</p><Link className="button button-primary" href="/">Return home</Link></section>; }
