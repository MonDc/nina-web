const API_BASE = "https://uncomprehendingly-unmiscible-charlette.ngrok-free.dev";

window.NinaAPI = {
    async newGame(difficulty) {
        const r = await fetch(`${API_BASE}/new?difficulty=${difficulty}`, {
            method: "POST",
            headers: { "ngrok-skip-browser-warning": "true" }
        });
        return r.json();
    },
    async check(board) {
        const r = await fetch(`${API_BASE}/check`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true"
            },
            body: JSON.stringify({ board })
        });
        return r.json();
    },
    async hint(board, solution) {
        const r = await fetch(`${API_BASE}/hint`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true"
            },
            body: JSON.stringify({ board, solution })
        });
        return r.json();
    }
};