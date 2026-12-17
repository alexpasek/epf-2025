import { serviceGuideContent } from "./december2026ServiceGuideContent";

const blocks = (text) => text.trim().split(/\n\s*\n/).map((paragraph) => {
  if (paragraph.startsWith("### ")) return { html: `<h3>${paragraph.slice(4)}</h3>` };
  if (paragraph.startsWith("## ")) return { html: `<h2>${paragraph.slice(3)}</h2>` };
  return paragraph.includes("<") ? { html: paragraph } : paragraph;
});

const photo = (src, alt) => ({ src, alt, description: "Separate existing site example, not a stage of the featured room or evidence of a local customer project." });
const preparation = photo("/blog/drywall-repair-drying-time-featured.png", "Taped joints and a ceiling patch in a protected room");
const protection = photo("/services/hamilton/hamilton-ceiling-protection.png", "Floor coverings and screened doorway prepared for overhead work");
const smooth = photo("/blog/smooth-ceiling-inspection-checklist.webp", "Smooth matte ceiling and wall junctions in a bright living room");
const paper = photo("/blog/drywall-repair-after-wallpaper.webp", "Cream patterned wallpaper beside torn brown wall facing");
const garage = photo("/blog/garage-drywall-repair-before-painting-featured.webp", "Garage wall with prepared joints and spot-primed repairs above a protected floor");
const trim = photo("/blog/baseboard-installation-mississauga-featured.png", "White baseboard fitting beside a finished floor in a protected room");
const trimDetail = photo("/gallery/baseboard-installation/baseboard-installation00001.jpg", "Finished white baseboard along an interior wall");
const guide = (slug, anchor, description, image = preparation) => ({ href: `/blog/${slug}/`, anchor, description, image: image.src, imageAlt: image.alt });

const definitions = [
  {
    key: "installation", slug: "drywall-installation-existing-trim-grimsby",
    title: "Drywall Installation Around Existing Trim in Grimsby",
    metaTitle: "Drywall Installation Around Trim in Grimsby | EPF",
    metaDescription: "Planning drywall installation in Grimsby? Check retained door trim, wall depth, old-to-new joints, finish levels and the painting handoff before boarding.",
    keywords: ["drywall installation around existing trim Grimsby", "new drywall meets old plaster", "drywall finish levels"],
    articleSection: "Drywall installation", serviceType: "Drywall Installation",
    excerpt: "Plan the wall face and retained trim before the first sheet is installed. Clear junctions make the finishing and painting scope easier to agree.",
    quickAnswer: "Check the proposed wall position against retained casing, returns and adjacent surfaces before choosing the installation detail. The board and required assembly come first; joint treatment and painting boundaries follow. Extra compound or caulk cannot solve every depth mismatch.",
    imageAlt: "New drywall and joint compound meeting retained painted door trim",
    photos: [preparation, protection], sourceSlug: "drywall-installation-mistakes-uneven-walls",
    links: [guide("drywall-installation-mistakes-uneven-walls", "Avoid installation problems that show later", "Board layout and preparation before decorating."), guide("level-4-vs-level-5-drywall-finish-gta", "Compare drywall finish levels", "Choose preparation around lighting and decoration.", smooth)],
    faqs: [
      ["Can existing door trim stay during drywall installation?", "Sometimes, if its condition and projection suit the proposed wall face. Assess the junction first and agree whether removal, touch-ups or repainting are included. Retaining trim does not automatically preserve every part of its coating."],
      ["Can a skim coat fix a wall that sits behind the casing?", "Finishing can correct suitable surface variation, but it should not substitute for an appropriate installation detail. Have the wall depth and support assessed before choosing the method."],
      ["Does new drywall always need Level 5 finishing?", "No. Decoration, lighting and surface expectations inform the choice. Specify the preparation and coating endpoint for each relevant surface rather than relying only on a finish-level number."],
      ["Who confirms that services can be enclosed?", "The responsible trades and relevant professionals should confirm readiness, applicable inspection stages and future access requirements. The drywall crew should not guess whether concealed services are ready to cover."],
      ["What photos help with a Grimsby installation quote?", "Send full-wall views, retained trim, existing exposed junctions and the access route. Include dimensions, planned lighting and what must remain. Do not disturb material just to improve a photograph."]
    ]
  },
  {
    key: "painting", slug: "painting-dark-walls-light-mississauga",
    title: "Painting Dark Walls a Light Colour in Mississauga",
    metaTitle: "Painting Dark Walls Light in Mississauga | EPF",
    metaDescription: "Changing dark walls to a light colour in Mississauga? Plan samples, repairs, primer, coverage, sheen and room access before agreeing on the painting scope.",
    keywords: ["painting dark walls a light colour Mississauga", "primer for dark walls", "interior colour change"],
    articleSection: "Interior painting", serviceType: "Interior Painting",
    excerpt: "A dark-to-light change starts with the surface and the sample, then the coating system. Compare complete preparation and coverage instead of guessing coat counts.",
    quickAnswer: "Assess the existing coating, repair visible defects and select the colour under the room's actual lighting. Discuss a suitable primer and finish-paint system instead of a universal coat count. Confirm the surfaces included and how completed coverage will be reviewed.",
    imageAlt: "Light paint sample board beside a dark navy wall in a protected room",
    photos: [preparation, smooth], sourceSlug: "repaint-wall-after-drywall-repair",
    links: [guide("whole-house-interior-painting-mississauga-planning-guide", "Plan the painting sequence across rooms", "Coordinate occupied spaces and protection.", protection), guide("repaint-wall-after-drywall-repair", "Choose the repainting boundary", "Connect local repairs with complete-wall decoration.")],
    faqs: [
      ["Do dark walls always need a separate primer?", "Colour alone does not decide the system. The existing coating, repairs, selected paint and manufacturer instructions matter. Ask the painter to explain the proposed preparation for the actual surface."],
      ["How many coats cover a dark wall with a light colour?", "There is no reliable universal count. Colours, product, surface and application affect coverage. Agree on the coating system and completed appearance, including how work outside that scope is handled."],
      ["Why does the white sample look different on each wall?", "Light, surrounding colours and retained materials affect its appearance. Review an appropriate sample in several positions under the room's normal lighting before approving the colour."],
      ["Will more paint hide raised patches?", "More coating can improve coverage but does not flatten a raised repair. Have surface defects assessed and corrected before expecting the new colour to look uniform."],
      ["Can the room be used immediately after painting?", "Follow the product's and painter's readiness and care instructions. Recoating, normal use, cleaning and furniture contact are different stages; a touch-dry check does not establish all of them."]
    ]
  },
  {
    key: "wallpaper", slug: "wallpaper-removal-around-cabinets-milton",
    title: "Wallpaper Removal Around Kitchen Cabinets in Milton",
    metaTitle: "Wallpaper Removal Around Cabinets in Milton | EPF",
    metaDescription: "Removing wallpaper around Milton kitchen cabinets? Define accessible edges, protect retained fittings and plan wall repairs, primer and the painting boundary.",
    keywords: ["wallpaper removal around cabinets Milton", "kitchen wallpaper removal", "wall preparation after wallpaper"],
    articleSection: "Wallpaper removal", serviceType: "Wallpaper Removal",
    excerpt: "Cabinets, backsplash edges and future layout changes determine which wallpaper can be reached and what wall finish should be left behind.",
    quickAnswer: "If cabinets stay, define the accessible wall and the edge where the new finish stops. If cabinetry moves, coordinate that work before the final wall assessment. Removal, residue preparation, repairs and painting are separate stages; concealed material cannot always be reached.",
    imageAlt: "Patterned wallpaper beside retained kitchen cabinets and backsplash",
    photos: [paper, preparation], sourceSlug: "drywall-repair-after-wallpaper-removal",
    links: [guide("drywall-repair-after-wallpaper-removal", "Understand the wall after stripping", "Distinguish backing, residue and damaged facing.", paper), guide("drywall-repair-after-built-ins-burlington", "Plan repairs after a cabinet is removed", "Assess mounting holes and exposed wall edges.", photo("/blog/drywall-repair-after-built-ins-burlington.webp", "Exposed wall with mounting holes and torn-paper areas"))],
    faqs: [
      ["Must cabinets come out to remove wallpaper?", "Not necessarily. Accessible wallcovering can be assessed around retained cabinets, with a clear finish boundary. Concealed material cannot always be reached without moving fittings, so record what remains hidden."],
      ["Should wallpaper come down before replacing the backsplash?", "Coordinate the actual scope with the backsplash installer. Changed edges may expose new wall areas or affect preparation, so agree on the sequence and final touch-ups before decorating."],
      ["Is appliance disconnection part of wallpaper removal?", "Only if expressly included by an appropriately qualified provider. Arrange necessary service work separately rather than assuming the decorating crew will alter electrical or plumbing connections."],
      ["Can adhesive residue be painted over?", "Have the exposed material assessed and prepared with a compatible system. Ordinary finish paint should not be assumed to stabilize residue, loose backing or damaged facing."],
      ["What should a Milton wallpaper quote describe?", "Identify accessible walls, retained fittings, removal, residue preparation, repairs, primer, paint and cleanup. Cabinet changes and appliance handling need clear responsibilities and a process for newly exposed conditions."]
    ]
  },
  {
    key: "baseboards", slug: "who-installs-baseboards-after-flooring-north-york",
    title: "Who Installs Baseboards After Flooring in North York?",
    metaTitle: "Baseboards After Flooring in North York: Who Does What?",
    metaDescription: "Planning baseboards after new flooring in North York? Assign removal, fitting, wall repairs, caulking and paint, and agree on the flooring-to-trim handoff.",
    keywords: ["who installs baseboards after flooring North York", "baseboard installation after flooring", "baseboard caulking and painting"],
    articleSection: "Baseboard installation", serviceType: "Baseboard Installation",
    excerpt: "A baseboard installer can fit the trim, but someone still needs to own removal, wall preparation, caulking and paint. Agree on the complete handoff before booking.",
    quickAnswer: "Use a trim installer or contractor offering baseboard installation, and agree with the flooring company and painter on the remaining tasks. Confirm the floor's care and perimeter requirements, the trim profile and whether the quote ends at fitting, preparation or final paint.",
    imageAlt: "White baseboard lengths beside a finished floor and doorway",
    photos: [trim, trimDetail], sourceSlug: "baseboard-installation-mississauga-cost-materials-guide",
    links: [guide("choosing-right-baseboards-mdf-hardwood-pvc", "Compare baseboard materials", "Choose a suitable material and profile for the room.", trim), guide("baseboard-installation-mississauga-cost-materials-guide", "Understand the complete trim scope", "Compare fitting and finishing responsibilities.", trimDetail)],
    faqs: [
      ["Does the flooring installer always fit new baseboards?", "No. Some flooring contracts include trim work and others do not. Check the written scope and assign removal, fitting and finishing explicitly before booking the next trade."],
      ["Who handles caulking and paint after installation?", "It depends on the contract. Ask who fills fastener marks, caulks suitable joints, primes and paints. Pre-primed trim is not automatically a completed decorative finish."],
      ["Can the old baseboards be reused?", "Possibly, if their condition and profile suit the new floor and layout. Removal damage, floor-height changes and unavailable matching pieces can affect that decision. Agree on a replacement contingency before relying on reuse."],
      ["Should trim cover every flooring gap?", "Have the flooring contractor confirm the system's perimeter and movement requirements. Trim should not restrain the floor or conceal an unresolved installation problem merely to close a visible gap."],
      ["What should I send for a North York baseboard quote?", "Send floor-edge and casing photos, room measurements or approximate linear footage, the chosen profile and the status of old-trim removal. State whether final painting is included and share the flooring care instructions."]
    ]
  },
  {
    key: "garage", slug: "garage-drywall-repair-before-storage-st-catharines",
    title: "Garage Drywall Repair Before Storage in St. Catharines",
    metaTitle: "Garage Drywall Repair Before Storage | St. Catharines",
    metaDescription: "Planning garage storage in St. Catharines? Assess loose tape and damaged drywall first, then agree on access, finishing, paint and the storage handoff.",
    keywords: ["garage drywall repair before storage St. Catharines", "garage wall repairs", "garage drywall finishing"],
    articleSection: "Garage drywall repair", serviceType: "Garage Drywall Repair",
    excerpt: "Assess and repair garage surfaces while they are accessible. Keep the drywall finish, storage support and final painting responsibilities clear.",
    quickAnswer: "Assess peeling tape, damaged board and underlying conditions before storage blocks access. Agree on the repair and decorative finish separately from the storage mounting design. A smooth wall does not establish its load capacity, and required wall or ceiling performance must be preserved.",
    imageAlt: "Garage wall repairs with freestanding shelving kept clear of the work area",
    photos: [garage, photo("/blog/why-garage-drywall-tape-peels-featured.webp", "Curled drywall tape along a garage wall joint beside a door track")],
    sourceSlug: "garage-drywall-repair-before-painting",
    links: [guide("why-garage-drywall-tape-peels", "Understand failed garage tape", "Separate loose joints from purely decorative roughness.", garage), guide("garage-drywall-finishing-levels", "Choose a practical garage finish", "Match preparation to intended use and decoration.", garage)],
    faqs: [
      ["Should garage drywall be repaired before shelves are installed?", "Often that provides better access to seams, corners and painting boundaries. Coordinate the actual repair and storage plan before installation, including any support or access requirements."],
      ["Can a cabinet hide peeling drywall tape?", "Concealing a failed joint does not repair it. Have the condition and cause assessed, and preserve the relevant wall or ceiling assembly even where storage will cover the finish."],
      ["Does a repaired wall support heavy garage storage?", "The decorative repair does not establish load capacity. The storage installer or relevant professional must determine suitable support and fixing for the product, intended loads and construction."],
      ["Can an unheated garage be finished on the same schedule as a bedroom?", "Do not assume so. Compounds, primers and paints have application and readiness requirements. The contractor should assess actual room conditions and plan the stages accordingly."],
      ["What affects a St. Catharines garage repair quote?", "Failed joints, board condition, height, access, finish expectations, paint and cleanup all matter. Include the future storage layout and identify who clears belongings, handles support work and installs the storage."]
    ]
  },
  {
    key: "skylight", slug: "skylight-drywall-repair-after-leak-oakville",
    title: "Skylight Drywall Repair After a Leak in Oakville",
    metaTitle: "Skylight Drywall Repair After a Leak in Oakville | EPF",
    metaDescription: "Plan interior skylight drywall repair in Oakville after the leak source is resolved. Review shaft corners, damaged board, access, primer and painting scope.",
    keywords: ["skylight drywall repair after a leak Oakville", "interior skylight repair", "skylight shaft drywall"],
    articleSection: "Skylight and cathedral ceiling repair", serviceType: "Skylight Drywall Repair",
    excerpt: "Coordinate the source-repair handoff before restoring the interior shaft and ceiling. A small visible stain does not define the full repair or painting scope.",
    quickAnswer: "Have the source assessed and resolved, then establish the condition and readiness of affected materials before interior repair. Define damaged board, shaft corners, refinishing and paint separately. EPF's interior finishing scope does not replace roofing, glazing or other specialist source work.",
    imageAlt: "Interior skylight shaft with an old stain and a corner needing repair",
    photos: [photo("/blog/ceiling-water-stain-after-painting.webp", "Pale brown ring visible through white ceiling paint near a room corner"), smooth],
    sourceSlug: "ceiling-water-stain-after-painting",
    links: [guide("ceiling-water-stain-after-painting", "Understand a returning ceiling stain", "Keep source assessment separate from coating work.", preparation), guide("ceiling-texture-matching-after-drywall-repair", "Compare texture matching and wider finishing", "Define the visible ceiling result before repair.", smooth)],
    faqs: [
      ["Does EPF's skylight drywall service repair the roof leak?", "This service addresses the interior drywall and decorative finish. Roofing, flashing, glazing or other source repairs belong with the appropriate specialist before interior restoration proceeds."],
      ["Can an old stain simply be repainted?", "First confirm the source status and assess the affected material. Suitable retained surfaces may need preparation and a compatible coating system, but paint does not prove that moisture problems are resolved."],
      ["Must all stained drywall be replaced?", "The decision depends on assessed condition, support and suitability for the proposed finish. Stain size or a dry-looking face alone does not establish the complete repair requirement."],
      ["Why can a small skylight repair need a larger painting area?", "Shaft corners, ageing paint and the surrounding ceiling can affect the visible transition. Agree on the repair and painting boundaries separately, using natural edges where appropriate."],
      ["What photos help with an Oakville skylight assessment?", "Send the opening, close-ups of visible defects, the full ceiling and the floor access below it. Include source-repair information and planned changes. Do not climb or disturb material just to obtain measurements."]
    ]
  },
  {
    key: "contractor", slug: "drywall-contractor-multiple-trades-hamilton",
    title: "Drywall Contractor Coordination in Hamilton: Planning Trade Handoffs",
    metaTitle: "Drywall Contractor Coordination in Hamilton | EPF",
    metaDescription: "Planning drywall work with several trades in Hamilton? Agree on readiness, access, finishing, painting and room handoffs before setting the work schedule.",
    keywords: ["drywall contractor coordination Hamilton", "drywall trade handoffs", "drywall ready for painting"],
    articleSection: "Drywall contractor planning", serviceType: "Drywall Contractor",
    excerpt: "A clear trade handoff protects the finish and helps everyone understand when each room is ready. Define access, preparation and completion before scheduling.",
    quickAnswer: "Agree on who confirms readiness before enclosure, who completes each finishing stage and what the painter receives. Record required access and inspection stages with the responsible trades. A shared room-by-room scope is more useful than assuming everyone means the same thing by paint-ready.",
    imageAlt: "New partition and localized wall repairs in a room awaiting finishing",
    photos: [preparation, protection], sourceSlug: "drywall-contractor-hamilton-guide",
    links: [guide("drywall-contractor-hamilton-guide", "Plan a Hamilton drywall scope", "Compare responsibilities, access and finish expectations."), guide("drywall-installation-existing-trim-grimsby", "Plan retained trim and new board", "Check the junction before choosing the installation detail.", trim)],
    faqs: [
      ["Who decides when a wall can be closed?", "The responsible trades and relevant professionals should confirm readiness, required inspection stages and access provisions. The drywall contractor needs that handoff rather than assumptions about concealed work."],
      ["Does paint-ready mean the painter has no preparation left?", "Not automatically. Describe the agreed finish, sanding, cleaning, primer and inspection responsibilities in writing. The painter and drywall contractor should understand the same endpoint."],
      ["What happens if another trade cuts a finished wall?", "Document the new opening and assign the repair, protection, repainting and schedule implications before proceeding. Late changes should have a clear owner rather than becoming an assumed original inclusion."],
      ["Can a finished wall be used to support any fixture?", "The decorative finish does not establish suitable support. The relevant installer must confirm the required backing or fixing for the fixture and construction before concealment where necessary."],
      ["What helps a Hamilton contractor quote a multi-trade job?", "Provide room photos, dimensions, the planned changes and known access requirements. Identify retained finishes, other trades, inspection dependencies and whether the requested endpoint includes primer and paint."]
    ]
  },
  {
    key: "finishing", slug: "level-5-ceiling-finish-new-lighting-etobicoke",
    title: "Level 5 Ceiling Finishing and New Lighting in Etobicoke",
    metaTitle: "Level 5 Ceiling Finishing & Lighting in Etobicoke | EPF",
    metaDescription: "Changing ceiling lights in Etobicoke? Compare Level 4 and Level 5 preparation, existing surface repairs and paint expectations before choosing a smooth finish.",
    keywords: ["Level 5 ceiling finish Etobicoke", "smooth ceiling lighting", "Level 4 versus Level 5 finish"],
    articleSection: "Smooth ceiling refinishing", serviceType: "Smooth Ceiling Refinishing",
    excerpt: "New lighting can reveal ceiling detail that was easy to miss. Agree on the surface preparation, coating and viewing conditions before work begins.",
    quickAnswer: "Consider the planned lighting and decoration before specifying ceiling preparation. Level 5 adds a full skim coat over the prepared surface, but does not guarantee an optically perfect ceiling or replace suitable repairs. Assess the existing ceiling and agree on the finished appearance under the intended lighting.",
    imageAlt: "Daylight crossing a smooth ceiling beside a linear light fixture",
    photos: [smooth, preparation], sourceSlug: "smooth-ceiling-inspection-checklist",
    links: [guide("level-4-vs-level-5-drywall-finish-gta", "Compare Level 4 and Level 5 finishing", "Understand preparation and decoration together.", smooth), guide("smooth-ceiling-inspection-checklist", "Review the completed smooth ceiling", "Agree on practical inspection and touch-up boundaries.", smooth)],
    faqs: [
      ["Does every smooth ceiling need Level 5 finishing?", "No. The existing surface, selected decoration, lighting and agreed appearance inform the specification. Discuss the complete preparation and coating system rather than choosing by the level number alone."],
      ["Why do new lights reveal lines on an old ceiling?", "Light travelling across the surface can make variations and transitions more visible. Assess the cause and planned lighting before deciding whether repair, broader preparation or a coating change is appropriate."],
      ["Will extra paint hide raised joints?", "Finish paint should not be expected to flatten raised joints or correct unsuitable substrate preparation. Have visible defects assessed and include the necessary surface work in the scope."],
      ["Should lighting plans be settled before ceiling finishing?", "Yes, where practical. Give the finishing contractor the intended fixture layout and coordinate any electrical changes with a qualified provider. Late openings and changed lighting can affect repairs and appearance."],
      ["How should a Level 5 ceiling be reviewed?", "Agree on viewing conditions and normal intended lighting before work starts. Review preparation, primer, paint and any identified limitations together. A finish-level label is not a promise of perfection under every possible light."]
    ]
  },
  {
    key: "dust", slug: "dust-controlled-drywall-sanding-furnished-toronto",
    title: "Dust-Controlled Drywall Sanding in a Furnished Toronto Home",
    metaTitle: "Dust-Controlled Drywall Sanding in Toronto | EPF",
    metaDescription: "Plan drywall sanding in a furnished Toronto home: discuss extraction, covered belongings, doorway barriers, access, cleanup and room handover before repairs.",
    keywords: ["dust-controlled drywall sanding Toronto", "HEPA drywall sanding", "drywall repairs in furnished rooms"],
    articleSection: "Dust-controlled drywall repair", serviceType: "Dust-Controlled Drywall Sanding",
    excerpt: "Extraction is one part of preparing an occupied home for drywall work. Agree on belongings, access and cleanup as carefully as the wall repair itself.",
    quickAnswer: "Discuss source extraction, suitable separation and protection, clear work routes and an agreed cleanup boundary. Dust-controlled sanding reduces spread but is not a zero-dust guarantee. Unknown or suspect materials require appropriate assessment before disturbance; ordinary dust-control equipment does not replace that assessment.",
    imageAlt: "Covered furniture, doorway barrier and extraction equipment beside wall repairs",
    photos: [protection, preparation], sourceSlug: "hepa-sanding-containment-smooth-ceiling-projects",
    links: [guide("hepa-sanding-containment-smooth-ceiling-projects", "Understand extraction and room separation", "Plan protection as part of the finishing scope.", protection), guide("can-you-stay-home-during-popcorn-ceiling-removal", "Plan occupied-home access", "Consider room use and access during overhead work.", protection)],
    faqs: [
      ["Does dust-controlled sanding mean no dust at all?", "No. Source extraction and protection help control spread, but the result depends on the work, setup and cleanup. Agree on practical boundaries without treating the process as a zero-dust promise."],
      ["Can furniture stay in the room?", "That depends on room size, access and the work area. Agree on what must be removed and what can be protected, including fragile items and the route used by the crew. Covered furniture must not obstruct safe access."],
      ["Does a HEPA vacuum make unknown material safe to sand?", "No. Suspect materials need appropriate assessment before disturbance. Equipment selection does not establish material identity or replace specialist requirements where hazardous materials are involved."],
      ["What cleanup should the quote include?", "Identify the work zone, access route, waste handling and the surfaces included in cleanup. Discuss belongings and any areas outside the work boundary instead of assuming that a repair quote includes a whole-home deep clean."],
      ["What helps plan a Toronto sanding visit?", "Send photos of the repairs, room layout, belongings and access route. Explain which rooms must remain in use and any building access arrangements. Confirm protection, readiness and handover with the contractor before work begins."]
    ]
  }
];

export const december2026ServiceCoveragePosts = definitions.map(({ key, sourceSlug, ...post }) => ({
  date: "2026-12-17", dateModified: "2026-12-17", author: "EPF Pro Services", reviewedBy: "EPF Pro Services",
  schemaType: "BlogPosting", fieldGuideLayout: true, galleryLabel: "Planning illustrations", galleryHeading: "Surfaces, preparation and finish details",
  ...post, h1: post.title, about: post.title, image: `/blog/${post.slug}.webp`,
  quoteLocationLine: "Send wide room photos, close-ups, approximate dimensions and the finish you want so EPF can discuss scope and access before scheduling.",
  content: blocks(serviceGuideContent[key]), faqs: post.faqs.map(([q, a]) => ({ q, a })),
  photos: [{ src: `/blog/${post.slug}.webp`, alt: post.imageAlt, description: "Generated educational illustration, not a documented EPF project or a verified local property." }, ...post.photos],
}));

const discovery = new Map(definitions.map((definition) => [definition.sourceSlug, december2026ServiceCoveragePosts.find((post) => post.slug === definition.slug)]));

export function addServiceCoverageGuideLink(post) {
  const target = discovery.get(post.slug);
  if (!target) return post;
  const href = `/blog/${target.slug}/`;
  if ((post.links || []).some((link) => link.href === href)) return post;
  return { ...post, links: [{ href, anchor: target.title, description: target.excerpt, image: target.image, imageAlt: target.imageAlt }, ...(post.links || [])] };
}
