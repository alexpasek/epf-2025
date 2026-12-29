import { NextResponse } from "next/server";

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Keep the repair guides and the Dundas project companion guide on native routing.
  if ([
    '/blog/popcorn-ceiling-removal-cost-mississauga-condo-by-room',
    '/blog/popcorn-ceiling-removal-etobicoke-plaster-or-drywall',
    '/blog/ceiling-repair-after-moving-pendant-lights-oakville',
    '/blog/nail-pops-in-drywall-burlington',
    '/blog/dustless-popcorn-ceiling-removal-milton-open-stairs',
    '/blog/popcorn-ceiling-removal-with-pot-lights-gta',
    '/blog/compare-popcorn-ceiling-removal-quotes-gta',
    '/blog/partial-popcorn-ceiling-removal-toronto',
    '/blog/drywall-repair-after-built-ins-burlington',
    '/blog/drywall-installation-existing-trim-grimsby',
    '/blog/painting-dark-walls-light-mississauga',
    '/blog/wallpaper-removal-around-cabinets-milton',
    '/blog/who-installs-baseboards-after-flooring-north-york',
    '/blog/garage-drywall-repair-before-storage-st-catharines',
    '/blog/skylight-drywall-repair-after-leak-oakville',
    '/blog/drywall-contractor-multiple-trades-hamilton',
    '/blog/level-5-ceiling-finish-new-lighting-etobicoke',
    '/blog/dust-controlled-drywall-sanding-furnished-toronto',
    '/blog/drywall-repair-or-access-panel-mississauga',
    '/blog/popcorn-ceiling-removal-before-moving-oakville',
    '/blog/ceiling-texture-matching-after-drywall-repair',
    '/blog/popcorn-ceiling-removal-with-crown-moulding',
    '/blog/drywall-repair-after-wallpaper-removal',
    '/blog/why-popcorn-ceiling-removal-needs-skim-coating-hamilton',
    '/blog/how-to-compare-drywall-repair-quotes-occupied-home',
    '/blog/can-drywall-be-patched-and-painted-in-one-day',
    '/blog/what-should-drywall-repair-quote-include',
    '/blog/repaint-wall-after-drywall-repair',
    '/blog/drywall-repair-drying-time-before-primer-paint',
  ].includes(pathname.replace(/\/$/, ""))) return NextResponse.next();

  // These guides use native routing to avoid a trailing-slash rewrite loop.
  if (['/blog/skim-coating-after-popcorn-ceiling-removal-mississauga', '/blog/popcorn-ceiling-removal-burlington-local-guide', '/blog/condo-popcorn-ceiling-removal-mississauga', '/blog/repairing-water-damaged-drywall', '/blog/popcorn-ceiling-repair-after-wall-removal', '/blog/concrete-condo-ceiling-popcorn-removal-finish-options', '/blog/ceiling-water-stain-after-painting', '/blog/bathroom-drywall-materials-and-finishing-guide','/blog/bathroom-drywall-mississauga-renovation-plan','/blog/bathroom-ceiling-repair-burlington','/blog/bathroom-drywall-after-leak-grimsby','/blog/toronto-condo-bathroom-drywall-planning'].includes(pathname.replace(/\/$/, ""))) return NextResponse.next();


  // Oakville articles use native Next routing. Rewriting their trailing slash
  // while trailingSlash is enabled can normalize back to the same URL and
  // repeatedly proxy the request instead of rendering the article.
  if (/^\/blog\/[^/]*oakville[^/]*\/?$/.test(pathname)) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/blog/") && pathname.length > 6 && pathname.endsWith("/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(0, -1);
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/blog/:path*"],
};
