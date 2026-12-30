const SUMMARY = `id type isAdult siteUrl title { romaji english native } format startDate { year }`;

const LIST_ITEM = `${SUMMARY} averageScore episodes chapters status genres coverImage { large }`;

const MEDIA = `
    id idMal type isAdult siteUrl
    title { romaji english native }
    format status description(asHtml: false)
    episodes duration chapters volumes source season seasonYear averageScore genres
    bannerImage coverImage { extraLarge color }
    startDate { year month day }
    endDate { year month day }
    nextAiringEpisode { episode airingAt }
    trailer { id site }
    studios(isMain: true) { nodes { name siteUrl } }
    staff(perPage: 4, sort: RELEVANCE) { edges { role node { name { full } siteUrl } } }
    relations { edges { relationType node { ${SUMMARY} } } }
`;

const CHARACTER = `
    id siteUrl favourites gender age
    name { full native alternative }
    image { large }
    description(asHtml: false)
    dateOfBirth { year month day }
    media(perPage: 15, sort: POPULARITY_DESC) { nodes { ${SUMMARY} } }
`;

const STUDIO = `
    id name siteUrl favourites isAnimationStudio
    media(perPage: 25, sort: POPULARITY_DESC, isMain: true) { nodes { ${LIST_ITEM} } }
`;

export const MEDIA_BY_ID = `query ($id: Int) { Media(id: $id) { ${MEDIA} } }`;

export const MEDIA_SEARCH = `query ($search: String, $type: MediaType, $isAdult: Boolean) {
    best: Page(perPage: 1) { media(search: $search, type: $type, isAdult: $isAdult, sort: SEARCH_MATCH) { ${MEDIA} } }
    matches: Page(perPage: 15) { media(search: $search, type: $type, isAdult: $isAdult, sort: SEARCH_MATCH) { ${SUMMARY} } }
}`;

export const MEDIA_SUGGEST = `query ($page: Int, $search: String, $type: MediaType, $isAdult: Boolean, $sort: [MediaSort]) {
    Page(page: $page, perPage: 50) { media(search: $search, type: $type, isAdult: $isAdult, sort: $sort) { ${SUMMARY} } }
}`;

export const MEDIA_LIST = `query ($page: Int, $type: MediaType, $sort: [MediaSort], $season: MediaSeason, $seasonYear: Int) {
    Page(page: $page, perPage: 25) {
        pageInfo { hasNextPage }
        media(type: $type, sort: $sort, season: $season, seasonYear: $seasonYear, isAdult: false) { ${LIST_ITEM} }
    }
}`;

export const CHARACTER_BY_ID = `query ($id: Int) { Character(id: $id) { ${CHARACTER} } }`;

export const CHARACTER_SEARCH = `query ($search: String) {
    Page(perPage: 5) { characters(search: $search, sort: SEARCH_MATCH) { ${CHARACTER} } }
}`;

export const CHARACTER_SUGGEST = `query ($page: Int, $search: String, $sort: [CharacterSort]) {
    Page(page: $page, perPage: 50) {
        characters(search: $search, sort: $sort) {
            id name { full } media(perPage: 5, sort: POPULARITY_DESC) { nodes { isAdult title { romaji english native } } }
        }
    }
}`;

export const STUDIO_BY_ID = `query ($id: Int) { Studio(id: $id) { ${STUDIO} } }`;

export const STUDIO_SEARCH = `query ($search: String) {
    Page(perPage: 5) { studios(search: $search, sort: SEARCH_MATCH) { ${STUDIO} } }
}`;

export const STUDIO_SUGGEST = `query ($page: Int, $search: String, $sort: [StudioSort]) {
    Page(page: $page, perPage: 50) {
        studios(search: $search, sort: $sort) { id name media(perPage: 5, sort: POPULARITY_DESC) { nodes { isAdult } } }
    }
}`;

export const AIRING = `query ($page: Int, $from: Int, $to: Int) {
    Page(page: $page, perPage: 50) {
        pageInfo { hasNextPage }
        airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) { episode airingAt media { ${SUMMARY} } }
    }
}`;
