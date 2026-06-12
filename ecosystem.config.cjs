module.exports = {
  apps: [
    {
      name: "toybozor",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3005",
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      max_restarts: 10,
      env: {
        NODE_ENV: "production",
        PORT: 3005,
      },
    },
  ],
};
