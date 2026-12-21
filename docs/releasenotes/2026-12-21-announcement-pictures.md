# Release announcements accept three new email pictures

Date: 2026-12-21

The announcement contract and the admin page now know three more pictures
the Growsearch email layout draws: `matched-on` (a search with the "Matched
on" row above its results), `product-page` (search on a product page, with
ideas and similar products) and `better-deal` (a pack-size price answer).
Before this, a draft using them was refused as an unknown picture.

The app's side is in `smart-search` (`app/announcement-email.js`) and must be
live first, because it draws the preview on the admin page and the email.
