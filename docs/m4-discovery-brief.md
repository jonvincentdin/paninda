# M4 discovery extension

Mode: Operate. Extend the approved marketplace with published shop/product search,
shop details, Saved Stores and safe code entry. Preserve customer-first navigation,
white surfaces, Manrope/Inter, restrained green and shared controls.

## Direction contract

THESIS: Find a product, see which shop offers it, and return to that shop. Search
leads the existing Home composition; no new brand or marketing sections.

OWN-WORLD: Existing 1200px canvas, readable 600px form measure, charcoal actions,
flat shop rows and responsive product cards. Photos appear only when supplied.

STORY: Browse stores or products, refine by area/category, open a store, inspect
its price and stated availability, and save it after signing in. Code entry opens
only validated Paninda destinations; manual entry always remains available.

FIRST VIEWPORT: Home title and full-width search, Stores/Products mode and compact
filters precede results. Shop details show name, area/hours when provided and the
Save store action before products. Saved Stores has explicit guest/empty states.

FORM: Extend the established marketplace and component patterns directly. No new
visual-world roll. Fresh backend results replace sample content only when configured.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Database contract before migration

Shops gain public description, area, business-hours text and explicit publication.
Existing shops default unpublished. Published and unarchived shops are public;
members retain private access to their own unpublished shop. Public columns contain
no staff contact or payment information. Future private shop data needs separate
tables/grants, never extra public columns by accident.

Products represent shared identity, category and unit. Shop products represent a
specific shop's price in integer PHP centavos, listing flag and stated availability
(unknown/available/unavailable). M4 does not claim counted stock or mutate inventory.
Only published products and listed offerings in published unarchived shops are
public. Identifiers attach to product identity; numeric barcodes or Paninda product
UUID codes resolve into product details and offering stores.

Saved Stores uses a composite user/shop key, owner-only select/insert/delete RLS,
and permits new saves only for published unarchived shops. A store that later
becomes private remains removable from Saved Stores without exposing its details.
Anonymous clients cannot save. Clients cannot publish shops or modify offerings.

Search runs on the server with bounded pages and deterministic ordering. No seed
catalog is installed as real stock. All integration fixtures are synthetic and
removed afterward. Native camera is opt-in; web has manual/paste entry. Hardware
scanning requires separate device acceptance.
