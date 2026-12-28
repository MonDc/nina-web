const API_BASE = "http://192.168.178.25:8080";

window.NinaAPI = {
    async newGame(difficulty) {
        const r = await fetch(`${API_BASE}/new?difficulty=${difficulty}`, { method: "POST" });
        return r.json();
    },
    async check(board) {
        const r = await fetch(`${API_BASE}/check`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ board })
        });
        return r.json();
    },
    async hint(board, solution) {
        const r = await fetch(`${API_BASE}/hint`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ board, solution })
        });
        return r.json();
    }
};