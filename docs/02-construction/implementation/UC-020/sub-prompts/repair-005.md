# Repair 005 — Correct blog card image mapping

## Evidence

Visual review of the Docker Compose page at `/blog` showed that the first article cover was a snowy tree and the second was a plasma globe, while the frozen Figma list capture for node `494:17620` shows the card-cover sequence as code, smartwatch, person at monitors, circuit board, digital-light installation, plasma globe, keyboard, and computer workspace. The generation had wired multiple sidebar-gallery images into article records. Article alternative text also described different images than the rendered files.

## AI repair prompt

Repair only the blog article cover mapping so the eight generated article records use the eight card-cover assets in order from the verified offline Figma dataset capture for node `494:17620`: raw-009, raw-010, raw-014, raw-017, raw-018, raw-013, raw-020, and raw-006. Preserve the dataset file formats and make the migration's image URLs use the matching finalsource filenames. Update each article's alternative text to accurately describe its selected image. Do not alter article text, routes, schema, authorization, API behavior, or other UI. Rebuild the FE/BE Compose runtime and visually confirm the blog list and an article detail page. Do not create or run tests.
