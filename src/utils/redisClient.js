const { createClient } = require("redis");

// For local Redis
const redis = createClient({
  socket: {
    host: "127.0.0.1",
    port: 6379,
  },
  database: 0, // default database
});

// Optional: handle errors
redis.on("error", (err) => {
  console.error("Redis error:", err);
});

// Connect to Redis
(async () => {
  await redis.connect();
})();

module.exports = redis;
