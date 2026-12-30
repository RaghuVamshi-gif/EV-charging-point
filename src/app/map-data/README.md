# Voltline open map data

Data retrieved 30 December 2026 through one-time public queries, for non-commercial portfolio demonstration.

- Road route geometry and distance: OSRM open demo router, based on OpenStreetMap. Request URLs in routes.json. https://project-osrm.org/
- Charging station points: OpenStreetMap (amenity=charging_station), bounded Overpass API query for 12.1,76.4,17.6,78.8; explicitly private/no-access stations excluded. The data source and retrieval timestamp are in stations.json. Each point links to its original OSM object.
- Derived geographic data in these JSON files is available under the Open Database License (ODbL). © OpenStreetMap contributors. https://www.openstreetmap.org/copyright
- Basemap: standard OpenStreetMap tiles under https://operations.osmfoundation.org/policies/tiles/. Tiles are displayed on demand, not downloaded or prefetched.
- This is a snapshot, not real-time availability. Candidate detours use estimated straight-line offsets; no actual turn-by-turn navigation, EV connector validation, reservation or payment.
