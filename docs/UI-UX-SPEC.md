# Asterra UI and UX specification

This document describes the current interface unless a section is explicitly marked proposed. `index.html` supplies the controls, `src/ui.js` handles stacking/settings input, `src/home.js` handles the hub, and `src/integrated.css` plus `src/styles.css` define its presentation.

## Visual language and layout

The game uses a miniature geometric world, teal and warm stone colors, cream type, amber purchase/confirmation buttons, and translucent dark panels over 3D scenes. The city remains the visual focus. The Overview welcome text has a dark translucent backing; desktop camera framing places the featured building to its right. At phone width, the welcome panel and navigation stack above the scene and the footer controls stay readable. Hover is a desktop enhancement; click or tap is the reliable action.

## Opening and tutorial

A first visit defaults to the name entry and nine-part earthquake story. The player enters a nonempty contractor name, advances with Continue, and then enters the guided stacking tutorial. The tutorial presents flip, rotation, axis and drop steps, and blocks a wrong drop where its step requires alignment. A player with the opening flag but without tutorial completion returns to the tutorial. A player with the tutorial completion flag opens the city. Settings and the city footer offer access to replay/practice, and New game starts the onboarding path again because it creates a fresh save.

## City Overview and Contracts

Overview shows the player name, the next contract, build count, balance and city scene. Tabs switch Overview, Contracts and Manage city. Contracts lists the three plans in order. Future plans are disabled until earlier plans complete. Selecting the next available plan shows its blueprint, tile allotment, fill target and reward range. Choose site enters a site-selection state. Hovering a hex shows a placement preview; clicking selects it; the detail panel shows READY or UNAVAILABLE and a reason. Continue building starts the stacking scene only for a valid selected hex. Escape or Cancel removes the preview without spending coins.

Hovering a completed building on desktop shows a circular grade badge. Click or tap opens its action menu. Move selects another valid vacant meadow with a ghost preview and confirms without a fee; Escape cancels. Rotate changes its facing by 60° and saves immediately. Rebuild shows Free for the first attempt or the current configurable fee later, then starts that building's stacking contract. An unfinished rebuild keeps the previous building. A worse or equal completed attempt also keeps the previous grade and pays no new density reward.

## Manage city

Catalog buttons show the item name and price. Choosing a tool clears the previous selection. Hover gives a visual preview over a hex, and click selects the destination. A green preview means the current placement check passes; red means it does not. The detail panel explains invalid placement or shows the total price. Confirm is disabled for invalid placement. A successful purchase deducts coins, saves, redraws the city, and displays a placement message. Failed validation deducts nothing. R or the Rotate control turns applicable preview items; Enter confirms a valid selection; Escape cancels. Right-drag orbits, middle-drag pans, scroll zooms, and Reset view restores the city camera.

Meadow hexes must touch existing terrain. Roads and paths use empty terrain and connect visually to routes and buildings. A bridge requires a pond and two opposite clear dry banks. Gardens require suitable completed roofs. Lantern pairs go on paths or roads and cannot be bought twice on the same route. Prices and restrictions are defined by `city/state.js`, which is the behavioral authority if the display text ever differs.

## Stacking HUD, reveal and results

The contract HUD displays blueprint fill and a Finish building button when the target is met. The moving piece has Flip, Rotate, Axis, Powerups and Drop controls, plus the configured keyboard equivalents. Tile value counts down while a piece is active. Pause offers restart and return to city. Completing a contract first turns the blocks into a pristine house, holds briefly, then presents grade-specific sound and wear. A+ and A remain clean. Reduced-motion preference goes directly to the final state. Results show grade, its explanatory line, density reward, tile earnings/penalties and total. Continue returns to the hub.

## Settings, persistence and errors

Settings opens from the city or stacking controls. It offers contractor name, key bindings, sound and camera sensitivity. Name must be nonempty. Press a binding button and then a letter, number or Space; a duplicate or invalid key produces a message without changing the binding. Escape cancels capture. Sound defaults on. Camera sensitivity defaults to 1×, clamped between 0.5× and 2× when an old save is read. Changes save locally. Returning players keep city progress and settings on reload. If the save cannot be read, a warning is shown and the unreadable value is preserved until the user deliberately resets it. The New game button opens a confirmation dialog before clearing the namespaced game save.

## Accessibility and feedback

Core actions are buttons with labels and keyboard controls. Dialogs and live status regions are marked in `index.html`. Disabled actions should remain visibly distinct. Placement feedback uses both color and text so color is not the only signal. Respect `prefers-reduced-motion` during the reveal and city animation. The 3D canvases have descriptive labels, while critical grade, cost and validation information remains in HTML text.
