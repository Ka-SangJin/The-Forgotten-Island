import {
    buildExtendedMap
} from "../systems/island-map.js";

export function getDetailedMapView(state) {
    const map = buildExtendedMap(state);

    function convert(group) {
        const discovered = group.places.length>0;

        return {
            id:group.id,
            title:discovered
                ? group.title
                : "미탐험 지역",

            discovered,
            current:group.current,

            count:group.places.length,
            total:discovered ? group.total : null,

            percentage:discovered && group.total
                ? Math.round(
                    group.places.length/group.total*100
                )
                : 0,

            places:group.places.map(place=>({
                id:place.id,
                name:place.name,
                current:place.current
            }))
        };
    }

    const groups = map.groups.map(convert);
    const expansions = map.expansions.map(convert);

    return {
        groups,
        expansions,
        count:map.count,
        total:map.total,

        percentage:map.total
            ? Math.round(map.count/map.total*100)
            : 0,

        discoveredRegions:[
            ...groups,...expansions
        ].filter(g=>g.discovered).length,

        totalRegions:
            groups.length+expansions.length
    };
}

function element(tag,className,text) {
    const node = document.createElement(tag);

    if (className) {
        node.className = className;
    }

    if (text!==undefined) {
        node.textContent = text;
    }

    return node;
}

function progressBar(value,label) {
    const track = element(
        "div","detail-map-progress"
    );

    track.setAttribute("role","progressbar");
    track.setAttribute("aria-label",label);
    track.setAttribute("aria-valuemin","0");
    track.setAttribute("aria-valuemax","100");
    track.setAttribute(
        "aria-valuenow",String(value)
    );

    const fill = element(
        "div","detail-map-progress-fill"
    );

    fill.style.width = value+"%";

    track.append(fill);

    return track;
}

function createRegion(group) {
    if (!group.discovered) {
        const hidden = element(
            "div","detail-map-hidden"
        );

        hidden.append(
            element(
                "span","detail-map-lock","?"
            ),
            element(
                "span","","미탐험 지역"
            )
        );

        return hidden;
    }

    const card = element(
        "details",
        "detail-map-region"+
            (group.current?" is-current":"")
    );

    card.dataset.region = group.id;

    card.open = group.current;

    const summary = element(
        "summary","detail-map-summary"
    );

    const heading = element(
        "div","detail-map-region-heading"
    );

    const name = element(
        "strong","",
        (group.current?"◆ ":"")+group.title
    );

    const count = element(
        "span","detail-map-count",
        group.count+" / "+group.total
    );

    heading.append(name,count);

    summary.append(
        heading,
        progressBar(
            group.percentage,
            group.title+" 탐험 진행률"
        )
    );

    const places = element(
        "ul","detail-map-places"
    );

    for (const place of group.places) {
        const row = element(
            "li",
            place.current?"is-current":""
        );

        row.append(
            element(
                "span","detail-map-place-marker",
                place.current?"◆":"·"
            ),
            element(
                "span","",place.name
            )
        );

        if (place.current) {
            row.setAttribute(
                "aria-current","location"
            );

            row.append(
                element(
                    "small",
                    "detail-map-current-label",
                    "현재 위치"
                )
            );
        }

        places.append(row);
    }

    card.append(summary,places);

    return card;
}

function createSection(title,groups) {
    const section = element(
        "section","detail-map-section"
    );

    const discovered = groups.filter(
        group=>group.discovered
    );

    const hidden = groups.filter(
        group=>!group.discovered
    );

    const heading = element(
        "div","detail-map-section-heading"
    );

    heading.append(
        element("h3","",title),
        element(
            "span","",
            discovered.length+" / "+groups.length
        )
    );

    section.append(heading);

    const grid = element(
        "div","detail-map-grid"
    );

    const ordered = [
        ...discovered.filter(g=>g.current),
        ...discovered.filter(g=>!g.current),
        ...hidden
    ];

    for (const group of ordered) {
        grid.append(createRegion(group));
    }

    section.append(grid);

    return section;
}

export function renderDetailedMap(container,state) {
    const view = getDetailedMapView(state);

    container.replaceChildren();

    const header = element(
        "div","detail-map-header"
    );

    header.append(
        element(
            "div",
            "detail-map-eyebrow",
            "EXPLORATION JOURNAL"
        ),
        element(
            "h2","","섬의 탐험 기록"
        )
    );

    const stats = element(
        "div","detail-map-stats"
    );

    const locations = element(
        "div","detail-map-stat"
    );

    locations.append(
        element("small","","발견한 장소"),
        element(
            "strong","",
            view.count+" / "+view.total
        )
    );

    const regions = element(
        "div","detail-map-stat"
    );

    regions.append(
        element("small","","발견한 지역"),
        element(
            "strong","",
            view.discoveredRegions+
                " / "+view.totalRegions
        )
    );

    const completion = element(
        "div","detail-map-stat"
    );

    completion.append(
        element("small","","탐험 진행률"),
        element(
            "strong","",
            view.percentage+"%"
        )
    );

    stats.append(
        locations,regions,completion
    );

    header.append(
        stats,
        progressBar(
            view.percentage,"전체 탐험 진행률"
        )
    );

    const currentGroup = [
        ...view.groups,...view.expansions
    ].find(g=>g.current);

    if (currentGroup) {
        const place = currentGroup.places.find(
            p=>p.current
        );

        const current = element(
            "div","detail-map-location"
        );

        current.append(
            element(
                "small","","현재 위치"
            ),
            element(
                "strong","",
                currentGroup.title+
                    " · "+(place?.name??"")
            )
        );

        header.append(current);
    }

    container.append(
        header,
        createSection(
            "섬의 주요 지역",
            view.groups
        ),
        createSection(
            "숨겨진 탐험 지역",
            view.expansions
        )
    );

    return view;
}