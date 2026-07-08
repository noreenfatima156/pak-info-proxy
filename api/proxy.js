export default async function handler(req, res) {
    // CORS
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "*");

    if (req.method === "OPTIONS") {
        return res.status(200).end();
    }

    const target = req.query.targeturl;

    if (!target) {
        return res.status(400).json({
            success: false,
            message: "Missing targeturl parameter",
        });
    }

    try {
        const headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/138 Safari/537.36",
            Accept: "*/*",
            "Accept-Language": "en-US,en;q=0.9",
            Referer: target,
        };

        const options = {
            method: req.method,
            headers,
            redirect: "follow",
        };

        if (req.method !== "GET" && req.method !== "HEAD") {
            options.body =
                typeof req.body === "string" ?
                req.body :
                JSON.stringify(req.body);
        }

        const response = await fetch(target, options);

        const contentType = response.headers.get("content-type");

        if (contentType) {
            res.setHeader("Content-Type", contentType);
        }

        const cache = response.headers.get("cache-control");

        if (cache) {
            res.setHeader("Cache-Control", cache);
        }

        const text = await response.text();

        return res.status(response.status).send(text);
    } catch (err) {
        return res.status(500).json({
            success: false,
            error: err.message,
        });
    }
}