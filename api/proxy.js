import express from "express";

const app = express();

app.use(express.json());

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "*");
    res.header("Access-Control-Allow-Methods", "*");
    next();
});

app.all("/proxy", async(req, res) => {
    const target = req.query.targeturl;

    if (!target) {
        return res.status(400).json({
            success: false,
            message: "Missing targeturl parameter",
        });
    }

    try {
        const response = await fetch(target, {
            method: req.method,
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/138 Safari/537.36",
            },
            redirect: "follow",
        });

        const text = await response.text();

        res.status(response.status).send(text);
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message,
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Proxy server running on port ${PORT}`);
});