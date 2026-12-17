const WINGO_API_CONFIG = {
    BASE_URL: window.location.origin,
    ENDPOINTS: {
        TOTAL_JOIN: '/api/wingo/total-join',
        STATS: '/api/wingo/stats',
        PREVIEW_RESULT: '/api/wingo/admin/preview-result',
        SET_RESULT: '/api/wingo/admin/set-result'
    },
    getUrl(endpointKey) {
        return `${this.BASE_URL}${this.ENDPOINTS[endpointKey]}`;
    }
};

async function fetchWingoTotalJoin(typeid = '1') {
    const res = await fetch(WINGO_API_CONFIG.getUrl('TOTAL_JOIN'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ typeid })
    });
    return res.json();
}

async function fetchWingoStats() {
    const res = await fetch(WINGO_API_CONFIG.getUrl('STATS'), {
        method: 'GET',
        credentials: 'include'
    });
    return res.json();
}

async function pollAdminPreview(typeid = '1') {
    const res = await fetch(WINGO_API_CONFIG.getUrl('PREVIEW_RESULT'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ typeid })
    });
    return res.json();
}

async function setAdminResult(typeid = '1', number = 0) {
    const res = await fetch(WINGO_API_CONFIG.getUrl('SET_RESULT'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ typeid, number })
    });
    return res.json();
}
