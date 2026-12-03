# fleed ecosystem portal — design review

## product intent

fleed.app is the entry point to the fleed ecosystem. it is not a personal portfolio, a product catalogue, or a dashboard. the first screen should make the three destinations feel like parts of one family while giving each product its own character. navigation should be immediate and obvious; the experience around it should feel considered rather than assembled from generic components.

## design direction

the visual language takes cues from craft's product-led presentation and rauno freiberg's interaction studies, while keeping the structure specific to fleed.

- warm paper-like page surface, quiet tonal shifts and subtle grain instead of a flat generic background.
- one shared system for radii, borders, shadows, spacing, type scale and easing.
- a large, restrained product name paired with a tactile launch control.
- an active product window with two peripheral windows that sit further back in space. the side windows are intentionally softened and blurred; the active one remains crisp and interactive.
- translucent controls are placed over real visual content, so blur communicates material and depth rather than acting as decoration.
- the three dock labels are text only and always lowercase: fleed, studeed and code.
- all visible interface copy is lowercase. category descriptions and status labels are removed.
- no generated images and no old application screenshots. the product scenes are built with semantic html and css and are explicitly illustrative, not representations of current production screens.

## interaction system

### ecosystem navigation

the dock, previous/next controls and touch swipe all select the same product state. selection updates the product name, destination, active dock marker and spatial positions of all three preview windows together. the movement direction follows the user's navigation direction. inactive windows are inert and hidden from assistive technology.

### interactive product previews

the previews contain reversible controls and live state changes so they feel like living interfaces rather than static images:

- fleed: switch between home, work and about pages; switch between site and style modes, adjust typography, palette and layout.
- studeed: switch between maths, english and science; reveal hints, cycle questions and switch the overview, subjects and progress workspace states.
- code: switch the visible file and toggle the assistant panel.

these controls are illustrative interaction samples. they do not write to, or claim to operate, the real products.

### pointer and touch

the active preview responds subtly to pointer movement through a restrained tilt and parallax shift. the halo follows the pointer at a lower amplitude. touch users can swipe horizontally across the preview stage, while the arrow controls remain available.

### hidden idea board

the existing idea board remains an easter egg, revealed by clicking the projects heading five times or using alt + shift + b. notes and drawings remain in local browser storage only.

## motion and material

the system uses three shared duration ranges: 180ms for control feedback, around 420ms for state changes, and up to 760ms for spatial transitions. a shared ease curve handles ordinary transitions; a spring curve handles spatial movement.

blur is layered intentionally:
- peripheral previews receive a soft blur and reduced contrast to establish depth.
- the selected preview becomes crisp and moves to the foreground.
- the dock and preview arrows use translucent surfaces with blur only where they overlay content.
- reduced-transparency preferences receive solid surfaces.
- reduced-motion preferences disable nonessential motion.

motion should preserve object permanence, respond to the user's action, and never delay access to the destination.

## reference study

### craft

the current public craft site presents a coherent set of product capabilities — docs, tasks, calendar, whiteboards and daily notes — through one product identity. the transferable idea is the consistency of the product family: different kinds of work are presented as parts of one environment, rather than unrelated campaigns. fleed uses a single navigation and material system, with a distinct live preview for each destination.

reference: https://www.craft.do/

note: a live browser session for hands-on pointer interaction with craft could not be started in this environment. the assessment uses the current public page and its exposed product structure, not a claim of completing a full interactive teardown of the signed-in app.

### rauno freiberg — designing depth

the essay explains how layered composition, foreground/background separation, blurred backdrops and staggered reveals communicate depth. it also stresses that the timing and order of motion should reflect the user's trigger and the hierarchy of the interface.

fleed applies this to the preview stack: the selected product stays sharp and actionable, while the surrounding products recede through blur, scale and reduced contrast. the dock remains on a distinct top layer.

reference: https://rauno.me/craft/depth

### rauno freiberg — invisible details of interaction design

the essay studies object permanence, gesture responsiveness, spatial consistency, kinetic movement and the trade-off between novelty and frequency. frequently used controls should stay efficient; expressive motion belongs to deliberate transitions and moments where it clarifies the relationship between objects.

fleed therefore uses direct dock selection for everyday navigation, with a more expressive spatial transition reserved for changing the selected product.

reference: https://rauno.me/craft/interaction-design

### rauno freiberg — craft experiments

the craft index includes toolbar morph, blur reveal, swiftui dock, minimap, staggered text and related interaction studies. these are references for material response and interaction craft, not elements to copy literally.

reference: https://rauno.me/craft

## design and ux council

| perspective | review question | implementation decision |
|---|---|---|
| product / ecosystem | does the first screen help someone enter the right product? | three destinations, one consistent selector, one direct action |
| visual design | does the system feel like one family without making every product identical? | shared type, spacing, border and glass tokens; individual preview palettes |
| art direction | are visuals real, current and honest? | native html/css placeholders; no generated art and no stale screenshots |
| interaction design | does every movement explain a state change? | selected-window morph, directional navigation, pointer response and functional preview controls |
| ux / accessibility | can every interaction be used without a mouse? | semantic buttons, active-state announcements, keyboard arrows, focus-visible states and reduced-motion support |
| responsive design | does the active product stay legible on small screens? | one active preview on mobile, compact sidebars and a persistent text dock |
| engineering | are the previews isolated from the actual products? | all controls are local demonstrations; links open the real destinations |

## quality bar

a passing browser test confirms mechanics and layout constraints; it cannot certify aesthetic quality. review the generated screenshots at each viewport and judge spacing, hierarchy, overlap, blur strength, text legibility, keyboard focus and reduced-motion behaviour before release.
