# Raw Feedback

I looks like the npm start just displayes the following message but do not start the server

> personal-operating-system@0.2.0 start
> node src/app.mjs

Startup complete. Run RUN_SERVER=1 PORT=3000 npm start to expose http://localhost:3000

The command "RUN_SERVER=1 PORT=3000 npm start" actually starts the server and it is the accessible in :3000


We need to make this behavios as default so the user needs just to run "npm start"
