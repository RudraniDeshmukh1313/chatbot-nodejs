const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const OpenAI = require("openai");
const axios = require("axios");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const client = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
});

const needsLiveSearch = (message) => {

    const keywords = [
        "today",
        "latest",
        "current",
        "news",
        "recent",
        "who won",
        "weather",
        "price",
        "score",
        "stock",
        "2025",
        "2026",
        "2027",
        "2028",
        "2029",
        "2030"
    ];

    return keywords.some(keyword =>
        message.toLowerCase().includes(keyword)
    );
};

async function searchWeb(query) {

    const response = await axios.post(
        "https://api.tavily.com/search",
        {
            api_key: process.env.TAVILY_API_KEY,
            query,
            search_depth: "advanced",
            max_results: 5,
            include_answer: true
        }
    );

    return response.data;

}

app.post("/chat", async (req, res) => {

    try {

        const { message } = req.body;

        let prompt = message;

        if (needsLiveSearch(message)) {

            const search = await searchWeb(message);

            prompt = `
You are an AI assistant.

Use the following LIVE search results to answer accurately.

Question:
${message}

Search Answer:
${search.answer}

Search Results:
${JSON.stringify(search.results, null, 2)}

Give a clear, concise answer.
`;

        }

        const completion =
            await client.chat.completions.create({

                model: "openai/gpt-oss-20b:free",

                messages: [

                    {
                        role: "system",
                        content:
`You are a helpful AI assistant.

If live search results are provided, use them as the primary source.

Never claim your knowledge only goes up to 2024.

If the information is uncertain, say so honestly.`

                    },

                    {

                        role: "user",

                        content: prompt

                    }

                ]

            });

        res.json({

            reply: completion.choices[0].message.content

        });

    }

    catch (error) {

        console.error(error.response?.data || error);

        res.status(500).json({

            reply:
                "Sorry, I couldn't retrieve the latest information."

        });

    }

});

const PORT = 3000;

app.listen(PORT, () => {

    console.log(
        `🚀 Server running on http://localhost:${PORT}`
    );

});