# Homepage visitor map

The map uses Natural Earth 1:110m land polygons sampled on a two-degree grid. No external map tiles are requested.

Deploy worker.mjs as a Cloudflare module Worker with a D1 binding named DB initialized from schema.sql. Set data-endpoint on the homepage section to the HTTPS /stats URL only after verifying the service. No data is collected while the endpoint is empty.

A visitor represents a persistent browser identifier. A visit is counted on the first load in a tab and on loads at least 30 minutes after the previous counted load in that tab. DNT and GPC clients request only public aggregates. The database retains hashed browser IDs and their city associations for deduplication, approximate city coordinates, counts and last city visit times. The application does not store IP addresses. City data comes from request.cf. Counts are estimates and do not identify individual people. Review retention, privacy notice and request rate limits before enabling collection.
