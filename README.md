# Order tracking support agent (demo)
A portfolio project. Not affiliated with Richpanel. Orders are mock data.

## Run it now
Unzip, then double-click public/index.html. It runs in demo mode (rules only).

## Put it online with real AI (free)
1. Create an API key at https://console.groq.com (check the current free limits there).
2. Create a GitHub repo and upload the api folder, public folder and this README.
3. At https://vercel.com, sign in with GitHub (Hobby plan) and import the repo. Framework preset: Other.
4. Add the environment variable GROQ_API_KEY with your key, then Deploy.
5. Open your link and send "where is my parcel, number 1042". The header should say Live mode.

Never put the key in any file or on GitHub.
If the model is retired, set GROQ_MODEL to a current one that supports tool use.

## How it works
message -> refund check (code) -> AI picks the tool -> code looks up the order -> code writes the reply
The AI never writes tracking details, so it can't invent them.
