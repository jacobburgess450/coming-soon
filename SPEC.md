# Interactive Personal Portfolio — The Listening Room

## 1. Project Overview

Build a fully functional, interactive personal portfolio website centered around a realistic music listening room inside a rustic mountain cabin inspired by Jackson Hole, Wyoming.

Use https://austinparkerstevens.com/ as a conceptual reference for interactive portfolio navigation, but create an entirely original visual identity and user experience.

The website should communicate my professional abilities, personality, creativity, entrepreneurial mindset, and passion for music through an immersive but intuitive experience.

I am a student at the University of Tennessee double majoring in Business Analytics and Finance with a minor in Applied Artificial Intelligence. My current career interests are consulting and financial planning. I enjoy solving problems, building practical products with AI, and pursuing entrepreneurial and creative projects.

Music is an important part of my identity. I grew up playing piano and trumpet for approximately six years and now play guitar and bass in a band. My favorite band is Dire Straits, and I enjoy various genres of rock, country, and occasionally R&B and pop. I also run a music poster design business.

The music theme should feel like an authentic representation of my personality rather than a superficial design gimmick.

## 2. Core Design Principles

The website should be:

- Realistic and immersive.
- Professional enough to share with recruiters, employers, and business professionals.
- Creative, memorable, and personal.
- Intuitive to navigate without instructions.
- Responsive across desktop, tablet, and mobile.
- Easy to maintain, customize, and expand.
- Visually sophisticated without being unnecessarily flashy.
- Completely silent, with no music, sound effects, or ambient audio.

Prioritize quality over quantity. Avoid generic AI-generated website aesthetics, excessive gradients, unnecessary rounded cards, cartoon illustrations, and gimmicky animations.

The website should feel intentionally designed rather than assembled from a generic template.

## 3. Visual Identity

### Environment

The homepage should depict a realistic listening room inside a sophisticated rustic mountain cabin that could be found in Jackson Hole, Wyoming.

The environment should feature:

- Reclaimed timber walls.
- Natural wood grain and realistic material textures.
- Dark walnut or aged wooden furniture.
- Natural stone accents where appropriate.
- Warm, earthy colors.
- A vintage wooden record console.
- A realistic hardwood floor.
- A textured woven rug.
- Tasteful decorative objects.
- Subtle signs that the room is lived in.

Avoid making the room look like an exaggerated Western saloon, hunting lodge, cartoon cabin, or furniture showroom.

### Lighting

The scene should take place during the daytime.

Use soft natural sunlight entering from a window, potentially outside the camera's field of view. Include realistic directional shadows, subtle reflections, and warm natural lighting.

The room should feel bright enough to comfortably explore while retaining the warmth and character of a mountain cabin.

### Color Palette

Use the following colors as an initial reference:

- Dark walnut: #3B2B21
- Aged timber: #806044
- Natural stone: #B5AC98
- Warm amber: #D5B17B
- Forest green: #343D32
- Warm cream: #F2EBDD

These colors should guide the visual identity but should not override the realistic appearance of the environment.

### Typography

Use sophisticated editorial serif typography for prominent headings and a clean, highly readable sans-serif font for body text.

The typography should complement the aesthetics of vintage record sleeves, album liner notes, and high-end editorial design.

### Copyright and Third-Party Imagery

Do not use any band logos, album artwork, trademarks, or likenesses of real musicians, including Dire Straits.

A Dire Straits reference is optional and must be text only, for example a handwritten setlist or note that mentions a favorite song title. If a reference could create a copyright or trademark issue, leave it out.

Any posters on the walls must be my own poster designs, uploaded through the admin dashboard. Use plain placeholders until I upload them.

## 4. Homepage

The homepage should primarily consist of the listening room itself.

Use a fixed, straight-on camera perspective facing a wall containing all primary interactive objects. Visitors should not need to physically navigate around the room.

The scene should occupy most of the viewport and feel like looking into a real physical space.

Include my name and professional tagline in a tasteful, unobtrusive position. Both are content stored in the database (see Section 10).

The room should contain the following interactive objects:

| Object | Destination |
|---|---|
| Large framed photograph of me performing music | About Me (including experience, résumé and contact) |
| Collection of vinyl records | All Projects |
| Record player | Featured Project |

The guitar on a stand and the speakers are decorative: they are part of the room but not interactive.

Include additional decorative objects to make the room feel natural and visually interesting. These may include a vintage amplifier, floor lamp, books, trumpet, posters of my own design, and plants.

Decorative objects should not compete visually with the primary interactive objects.

### Object Interactions

When a visitor hovers over an interactive object:

- Apply a subtle visual highlight.
- Display a small, elegant label identifying its destination.
- Change the cursor to indicate interactivity.
- Avoid exaggerated glowing effects or distracting animations.

When a visitor clicks an interactive object:

- Smoothly transition or zoom toward the object.
- Open the corresponding section of the portfolio.
- Provide an intuitive way to return to the room.

Interactive areas must align accurately with their corresponding visual objects.

## 5. Projects — The Vinyl Collection

The vinyl collection should be the signature interactive feature of the website.

Every project should be represented by its own vinyl album. I will personally design the album covers, so the website must support uploading and replacing custom cover artwork.

Do not automatically apply text or graphic overlays to my uploaded album covers.

### Project Status

Each project has a status: **Completed** or **In Progress**.

- In-progress albums show a small, tasteful "In the studio" label near the album, never on the cover art itself.
- The launch button is optional for in-progress projects.
- The case study fields for in-progress projects may be partially filled. Hide any empty fields rather than showing blank headings.

### Stage 1: Browsing the Collection

When the visitor selects the vinyl collection, transition into a close-up view of the records.

Display the albums in an interactive horizontal carousel inspired by physically browsing a vinyl collection.

The carousel should support:

- Mouse dragging.
- Trackpad scrolling.
- Touch swiping.
- Left and right arrow controls.
- Keyboard navigation.
- Smooth transitions between albums.
- A prominent centered album.
- Partially visible neighboring albums.

Each album should retain its original square proportions.

Display the selected project's name and optionally its category beneath the carousel.

The browsing experience should feel tactile and physical rather than like a conventional grid of website cards.

### Stage 2: Opening an Album

When a visitor selects an album, animate the sleeve opening like a gatefold vinyl record cover.

The gatefold should resemble a physical album that opens like a book.

The left interior panel should contain project artwork, screenshots, or other supporting visuals.

The right interior panel should contain the project case study, including:

- Project name.
- Description.
- Problem.
- My Role.
- Result.
- Skills and technologies used.

Support longer descriptions through a readable scrolling layout or an expanded case study view. Do not sacrifice readability to maintain the physical album metaphor.

A portion of the vinyl record should visibly protrude from the right side of the sleeve.

Use realistic paper textures, subtle shadows, physical depth, and natural opening animations.

### Stage 3: Playing the Project

The exposed vinyl record should be interactive.

When the visitor clicks the vinyl:

1. Animate the record sliding out of its sleeve.
2. Transition back to the room and zoom toward the record player.
3. Transition to a top-down close-up of the turntable, drawn in code (or from my artwork if I provide it).
4. In the close-up, animate the record being placed onto the platter.
5. Animate the record beginning to spin.
6. Move the tonearm into position.
7. Reveal a clear button allowing the visitor to open the actual project.

The record player in the room image is drawn nearly side-on, so it is not animated in the room itself. All turntable motion happens in the top-down close-up.

The record player represents launching a project rather than playing music.

There should be no audio at any stage.

Depending on the project, the launch button should support:

- Opening a deployed application.
- Opening an external website.
- Viewing an interactive demonstration.
- Opening a PDF or other project file.
- Viewing a GitHub repository.

Allow the button label to be customized for each project.

Do not automatically open external websites or files without the visitor's explicit action.

Also include a conventional project launch button inside the album case study so visitors can bypass the animation if desired.

### Featured Project

Clicking the record player directly from the homepage should open the currently designated featured project.

I should be able to change the featured project through the admin dashboard without modifying any code.

## 6. About Me — Framed Performance Photograph

A large framed photograph of me performing music should be mounted prominently on the cabin wall.

The photograph must be replaceable through the admin dashboard.

Clicking the frame should smoothly zoom toward the photograph and transition into the About Me section.

Style this section like sophisticated album liner notes, combining photography, editorial typography, and a clean reading experience.

Include:

- My name.
- Professional tagline.
- Professional biography.
- University and academic background.
- Career interests.
- Personal interests.
- Musical background.
- Entrepreneurial and creative pursuits, including my music poster design business.
- Optional additional photographs.
- Experience and résumé (Section 7).
- Contact information (Section 8).

The About page is the single place for my background, experience and contact details. It should have shareable links to its experience part (`/about#experience`) and contact part (`/about#contact`).

Use the following information as initial seed content:

I study Business Analytics and Finance at the University of Tennessee with a minor in Applied Artificial Intelligence. I am interested in consulting and financial planning and enjoy exploring how analytical thinking, creativity, and technology can solve practical problems.

Outside of academics, I build AI-assisted applications and run a music poster design business.

Music has been a significant part of my life. I grew up playing piano and trumpet and now play guitar and bass in a band. Dire Straits is my favorite band, but I enjoy a wide variety of rock, country, R&B, and pop.

All biography content must be stored in the database and be editable. Do not invent personal achievements, professional experience, or qualifications.

## 7. Experience and Résumé — Part of About

My professional experience and résumé are part of the About page (Section 6), not a separate section. The guitar in the room is decorative.

The experience part of About should be clean and professionally structured, with support for:

- Professional experience.
- Internships.
- Entrepreneurial experience.
- Leadership positions.
- Education.
- Relevant coursework.
- Certifications.
- Technical skills.
- Professional achievements.

Experience entries should support an organization name, role, dates, description, and relevant accomplishments.

Include a prominent button near the top of the About page to view or download my résumé as a PDF.

The résumé file and all experience entries must be stored in the database and file storage, and be manageable through the admin dashboard.

Maintain the rustic editorial visual identity while prioritizing readability and professional presentation.

## 8. Contact — Part of About

Contact information is part of the About page (Section 6), not a separate section. The speakers in the room are decorative.

The contact part of About should include:

- Email address.
- LinkedIn profile.
- Optional GitHub profile.
- Optional additional social or professional links.
- A button to copy my email address.

Keep the contact section simple, elegant, and professional.

All contact information must be stored in the database and editable through the admin dashboard.

## 9. Initial Project Content

Seed the database with the following two initial projects.

### Tried It

**Status:** Completed

**Description:** An app that lets you photograph grocery items and log preferences so you can remember what's worth buying again.

**Problem:** With so many variations of everyday products, my mom often struggled to remember which ones she had tried and whether she liked them. I built this app to eliminate that uncertainty and make it easier to shop based on past experiences.

**My Role:** I independently built the app from concept to functional product, defining its features and designing the user experience through AI-assisted development.

**Result:** As my first AI-assisted development project, I successfully transformed an everyday problem into a functional application in a single day. Throughout the process, I developed my prompt engineering skills, strengthened my problem-solving abilities, and learned how to leverage AI to turn an idea into a practical solution. Initial user feedback was positive, though the app's long-term impact has yet to be measured.

**Skills:** Problem-solving, product design, prompt engineering, AI-assisted development.

### Fit Maker

**Status:** In Progress (I will update this in the dashboard if it changes)

**Description:** An app that generates stylish outfits from your existing wardrobe using an algorithm built around established fashion principles.

**Problem:** I often struggled to put together stylish outfits without feeling the need to purchase new clothes. Much of traditional fashion inspiration felt overly expressive or impractical for everyday wear, so I built an app that helps users make the most of their existing wardrobe while maintaining a natural, effortless style.

**My Role:** I independently designed and developed the application using Claude Code, translating fashion principles such as color compatibility, fit, and proportions into an outfit-generation algorithm.

**Result:** I successfully transformed a subjective problem into a structured, rule-based solution. This project strengthened my ability to translate qualitative concepts into algorithmic logic while further developing my prompt engineering, analytical thinking, and AI-assisted development skills.

**Skills:** Algorithmic thinking, analytical reasoning, product design, prompt engineering, AI-assisted development.

Use temporary album cover placeholders until I upload my custom artwork.

Do not invent project URLs, user metrics, screenshots, or additional project details.

The architecture should support unlimited additional projects without requiring changes to the core website.

## 10. Content Storage From Day One

All personal content (name, tagline, biography, projects, experience, skills, contact information, and links) must live in the database from Phase 1. Uploaded files (album covers, photos, screenshots, posters, and the résumé PDF) must live in file storage.

- In Phase 1, create the database schema and a seed script that loads the initial content in Sections 6 and 9.
- Every public page reads its content from the database. Do not hardcode personal content in components.
- Until the admin dashboard exists (Phase 4), I will edit content with Drizzle Studio or the Neon console. Document how to do this in the README.
- Phase 4 adds the admin interface on top of the same database. It must not require a schema rewrite or content migration.

## 11. Private Admin Dashboard

Build a secure, private admin dashboard that allows me to manage the website's content without editing source code.

The dashboard should have a clean, conventional interface. It does not need to follow the immersive cabin theme.

### Authentication and Security

- Use Auth.js (NextAuth) with sign-in restricted to an allowlist containing only my email address, stored in an environment variable.
- Do not allow public account registration.
- Protect every admin page and every server action or API route that writes data. Check for an authorized admin session on the server for every write, not only in the browser.
- The public site may only read published content. Draft and unpublished projects must never be returned to public pages or public API responses.
- Keep the database connection string, Blob storage token, and auth secrets on the server only. Never expose them to the browser.

### Project Management

Allow me to:

- Create projects.
- Edit projects.
- Delete projects with confirmation.
- Save unpublished drafts.
- Publish and unpublish projects.
- Set project status (Completed or In Progress).
- Reorder projects in the vinyl carousel.
- Upload and replace album covers.
- Upload project screenshots and supporting images.
- Edit project descriptions, problems, roles, and results.
- Add skills, technologies, and categories.
- Attach project files.
- Add external project URLs.
- Customize project launch button labels.
- Designate a featured project.

### Personal Content Management

Allow me to edit:

- Name.
- Professional tagline.
- Biography.
- Education.
- Musical background.
- Personal interests.
- Performance photograph.
- Wall posters (my own designs).
- Experience entries.
- Skills.
- Résumé PDF.
- Contact information.
- Social and professional links.

### Uploads

Validate uploaded file types, enforce appropriate file size limits, and restrict uploads to the authenticated admin.

Provide clear loading, success, and error states throughout the dashboard.

## 12. Appearance Configuration

For version 1, appearance settings live in centralized configuration files in the codebase, not in the dashboard. This includes:

- Room background assets (desktop and mobile).
- Interactive object assets.
- Interactive object positions and hotspot shapes.
- Object labels.
- Website color palette.
- Typography settings.
- Animation durations and intensity.
- Decorative assets.

Keep these settings in a small number of clearly named files (for example `config/scene.ts`, `config/theme.ts`, `config/animation.ts`) so they are easy to edit by hand or with Claude Code.

Dashboard controls for appearance settings and a visual hotspot or scene editor are deferred to Phase 6, which is optional.

## 13. Modular Architecture and Future Customization

This is a major requirement.

I may decide to completely change the room's visual aesthetic in the future. For example, I might replace the rustic cabin with a mid-century modern apartment, recording studio, or another environment.

The website must be structured so that changing the environment does not require rebuilding the navigation system, project functionality, admin dashboard, or content database.

Separate the following layers:

1. **Environment layer:** Background imagery, room geometry, lighting, furniture, and decorative assets.
2. **Interactive object layer:** Picture frame, record collection, and record player.
3. **Interaction layer:** Hover states, click behavior, transitions, and animations.
4. **Content layer:** Projects, biography, experience, résumé, and contact information, stored in the database.
5. **Administration layer:** Authentication, database management, and uploads.

Use reusable components and centralized configuration files.

Each interactive object should have configurable properties such as:

- Unique identifier.
- Image or visual asset.
- Position.
- Dimensions.
- Interactive hotspot.
- Navigation destination.
- Hover behavior.
- Animation settings.
- Accessibility label.
- Layering order.

Changing the appearance of an object should not change its underlying functionality.

Store visual theme settings independently from application logic.

Document how to replace the environment, reposition objects, change animations, and add new interactive elements.

## 14. Rendering Approach and Visual Assets

For version 1, build the room from **one single high-resolution image of the whole room**, with invisible, accurately positioned clickable hotspots over each interactive object. Do not build the room from many separately generated objects, because their lighting and perspective will not match.

**I will create the room image myself in Photoshop.** Do not generate, source, or draw the room artwork. Build the site so my exported files drop in through the scene configuration.

Also plan a **separate portrait-oriented room image for mobile**, with its own hotspot positions, rather than shrinking or cropping the desktop image. I will make this in Photoshop too.

Nothing in the room image moves, so the room has no separately animated layers. I export one transparent cut-out of each interactive object (frame, record shelf, record player), positioned on the same canvas size as the room image so they line up exactly. The site measures each object's position and clickable outline from these cut-outs and uses them for the hover highlight.

The turntable launch sequence (Section 5, Stage 3) uses a separate top-down close-up, drawn in code unless I provide top-down artwork (platter, tonearm with its pivot noted, and record). Album sleeve and gatefold artwork is separate from the room.

Hover highlights are built in code from the cut-outs (a subtle brightening of the object itself), so I do not need to make separate highlighted versions of each object.

The scene should create a convincing sense of physical depth through:

- High-quality realistic imagery.
- Realistic shadows.
- Perspective consistency.
- Subtle depth effects.
- Smooth camera-style zoom transitions (for example CSS transforms on the room image).

Consider WebGL or Three.js only where they materially improve the experience, such as the vinyl or gatefold animation, without significantly compromising performance or maintainability.

Do not introduce a full 3D engine merely for the sake of using one.

In Phase 1, give me a Photoshop asset guide that covers:

- Exact canvas sizes for the desktop and mobile room images.
- Export formats and target file sizes.
- Which layers to export separately, and how to name the files.
- Where each interactive object should sit in the frame, so the hotspots and the navigation bar don't cover anything important.
- How to export the object cut-outs, and (for optional top-down turntable artwork) how to note the tonearm pivot point and the platter center.
- How to update the scene configuration after I replace an image.

Use simple placeholder blocks in the right positions until I deliver my artwork. Do not present placeholders as the finished experience.

## 15. Animations

Animations should feel natural, physical, and polished.

Use the following initial interaction behavior:

| Interaction | Animation |
|---|---|
| Initial page load | Gentle fade into the room |
| Object hover | Subtle highlight and label |
| Object selection | Smooth camera-style zoom |
| Record browsing | Tactile horizontal sliding |
| Album selection | Gatefold sleeve opening |
| Vinyl selection | Record sliding out of sleeve |
| Project launch sequence | Record placement, spinning, and tonearm movement |
| Return home | Smooth transition back into the room |

Avoid unnecessary animation delays.

Most navigation transitions should complete within approximately 300–700 milliseconds. The more elaborate vinyl sequence may take slightly longer, but it should remain skippable.

Keep animation settings centralized and configurable.

Respect the user's reduced-motion accessibility preferences.

Do not include sound effects or audio playback.

## 16. Conventional Navigation and Professional Usability

The interactive room should be the primary experience, but visitors must not be required to interact with it.

Include a minimal, persistent navigation bar with:

- Home.
- About.
- Projects.
- Contact (links to the contact part of the About page).
- Résumé download.

The old `/experience` and `/contact` addresses redirect to the matching parts of the About page.

Keep the navigation visually unobtrusive so that it does not distract from the room.

Every major section and individual project should have a direct, shareable URL.

Support browser back and forward navigation.

Recruiters should be able to access my résumé, projects, and contact information within seconds.

Provide a consistent way to return to the listening room from any section.

Do not use confusing music-related names in place of recognizable professional navigation labels.

Include a custom 404 page that matches the site's style and links back to the room.

## 17. Mobile Responsiveness

The desktop experience should prioritize the immersive room.

On mobile:

- Use the separate portrait room image and its own hotspot positions.
- Preserve the visual identity of the cabin.
- Keep interactive objects large enough to select comfortably.
- Avoid shrinking the entire desktop scene into an unusably small image.
- Provide a simplified navigation alternative when necessary.
- Support touch-based album browsing.
- Adapt the gatefold layout into a readable vertical format.
- Maintain access to every feature and project.

Do not compromise usability simply to preserve the desktop composition.

## 18. Accessibility, Performance, and SEO

Include:

- Keyboard-accessible interactive objects.
- Descriptive accessibility labels.
- Visible keyboard focus indicators.
- Appropriate color contrast.
- Alternative text for images.
- Reduced-motion support.
- Responsive image sizes.
- Optimized image formats such as WebP or AVIF.
- Lazy loading for nonessential assets.
- Loading states where necessary.
- Proper page titles and metadata.
- A share-preview (Open Graph) image for the site and for each project.
- A favicon.
- Search engine-friendly project and profile pages.
- Vercel Analytics.

Ensure that important professional information remains accessible even if animations fail or advanced visual features are unsupported.

Avoid excessive asset sizes, unnecessary dependencies, and long initial loading times.

## 19. Technology Stack

Use this stack:

- **Next.js** with TypeScript (App Router).
- **Tailwind CSS** for styling.
- **Motion for React** for transitions and animations.
- **Vercel** for hosting and deployment.
- **Neon Postgres**, added through the Vercel Marketplace, for the database.
- **Drizzle ORM** for the database schema, migrations, and seed script.
- **Vercel Blob** for uploaded files (album covers, photos, posters, résumé PDF).
- **Auth.js (NextAuth)** for admin authentication, restricted to my email.

If an existing project already uses a suitable stack, preserve it where practical. If a different technology would substantially improve the project, explain the tradeoffs before introducing it.

Keep credentials in environment variables. Provide a `.env.example` file listing every required variable without real secrets.

## 20. Development Process

Build this project in structured phases rather than attempting to implement everything simultaneously. Build only the phase I ask for in each session.

### Phase 1: Architecture, Content, and Foundation

- Inspect the existing project.
- Establish the project architecture and folder structure.
- Set up Neon Postgres through the Vercel Marketplace, Drizzle, and Vercel Blob.
- Create the database schema for all content, including project status and draft/published state.
- Write a seed script with the initial content from Sections 6 and 9.
- Load all public content from the database.
- Implement conventional navigation and shareable URLs.
- Build the core portfolio sections (About, Projects, Experience, Contact) as clean, conventional pages. (Experience and Contact were later merged into About.)
- Create the theme, animation, and scene configuration files.
- Establish the visual theme and reusable components.
- Deliver the Photoshop asset guide described in Section 14.

### Phase 2: Interactive Listening Room

- Build the homepage scene from the single room image.
- Establish the environment and object layers.
- Implement interactive hotspots from the scene configuration.
- Add hover labels.
- Connect objects to their corresponding sections.
- Implement the mobile room image and responsive scene behavior.

### Phase 3: Vinyl Project Experience

- Build the album carousel.
- Implement custom album cover support.
- Create the gatefold animation.
- Build the project case study layout.
- Implement project status display.
- Implement the exposed vinyl interaction.
- Create the turntable animation.
- Connect project launch actions.

### Phase 4: Admin Dashboard

- Implement Auth.js authentication restricted to my email.
- Protect all admin pages and write operations on the server.
- Configure file uploads to Vercel Blob with validation and size limits.
- Build project management.
- Build personal content management.
- Implement featured project selection.

### Phase 5: Polish and Testing

- Refine visual realism.
- Improve animations.
- Test mobile layouts.
- Test keyboard navigation and accessibility.
- Optimize performance.
- Test all navigation and project links.
- Test authentication and administrative permissions, including that drafts never appear publicly.
- Resolve bugs.
- Prepare deployment documentation.

### Phase 6 (Optional): Appearance Controls

- Move appearance settings (colors, fonts, animation timing, object positions) into the dashboard.
- Build a visual hotspot or scene editor.

At the end of each phase, ensure that the website remains functional, deployed, and testable.

Do not move forward with a broken foundation.

## 21. Development Instructions

Act as an experienced product designer, creative director, and full-stack software engineer.

Before writing substantial code in each phase:

- Inspect the existing repository.
- Identify any missing requirements or assets.
- Propose the architecture or changes for that phase.
- Explain major technical decisions and tradeoffs.
- Identify any services that require accounts, credentials, or external configuration, with step-by-step setup instructions.
- Establish a clear implementation plan and wait for my approval.

Ask me for clarification only when a decision materially affects the creative direction, functionality, security, or long-term maintainability.

For smaller implementation decisions, use your judgment and document your assumptions.

Do not unnecessarily overwrite working functionality when implementing new features.

Do not hardcode personal content that should be stored in the database.

Do not invent personal information, project outcomes, or professional achievements.

Use descriptive component names, organized directories, reusable logic, and maintainable code.

Run relevant tests, type checks, and production builds throughout development. Report actual failures rather than claiming that untested features work.

Maintain a README explaining:

- How to run the website locally.
- How to set up Neon Postgres, Vercel Blob, and Auth.js, and which environment variables they need.
- How to run the seed script.
- How to edit content before the dashboard exists (Drizzle Studio or the Neon console).
- How to access the admin dashboard.
- How to add and edit projects.
- How to upload album covers.
- How to replace room assets.
- How to reposition interactive objects.
- How to modify animations.
- How to deploy the website.
- How to maintain the website in the future.

## 22. Definition of Success

The finished website should make a visitor feel as though they have entered my personal listening room.

They should be able to explore my background, experience and contact details by selecting the framed photograph, browse my projects like a collection of vinyl records, and launch a project through the record player.

The experience should be memorable enough to distinguish me from other candidates while remaining professional, intuitive, and easy to navigate.

I should be able to independently maintain the website through the admin dashboard, add new projects and custom album covers, update my professional information, and eventually change the room's visual aesthetic without rebuilding the entire application.

Music should be the medium through which visitors explore my portfolio, but my professional capabilities should remain the substance of the experience.

Begin by inspecting the project environment and proposing the Phase 1 implementation plan, architecture, and visual asset requirements. Do not start Phase 2 until I ask.
