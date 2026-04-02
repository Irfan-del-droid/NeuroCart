require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const mongoose = require("mongoose");
const BehaviorSession = require("../models/BehaviorSession");
const Store = require("../models/Store");

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const store = await Store.findOne({});
  if (!store) { console.log("No store found"); process.exit(1); }
  
  const tenantId = store.workspaceId;
  const storeId = store._id;
  const sessions = [];
  const fatigueLevels = ["none", "low", "moderate", "high", "critical"];

  for (let i = 0; i < 50; i++) {
    const fatigueLevel = fatigueLevels[Math.floor(Math.random() * fatigueLevels.length)];
    const startedAt = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);
    const durationMs = (2 + Math.random() * 20) * 60 * 1000;
    
    sessions.push({
      sessionId: "sess_" + Math.random().toString(36).slice(2),
      tenantId: tenantId,
      storeId: storeId,
      workspaceId: tenantId,
      userId: "user_" + Math.random().toString(36).slice(2),
      startedAt: startedAt,
      lastActivity: new Date(startedAt.getTime() + durationMs),
      endedAt: new Date(startedAt.getTime() + durationMs),
      events: [{ type: "scroll", timestamp: startedAt, data: { speed: 200 } }],
      fatigueScore: Math.floor(Math.random() * 100),
      fatigueLevel,
      cognitiveLoadScore: Math.floor(Math.random() * 100),
      decisionConfidence: Math.floor(Math.random() * 100),
      converted: Math.random() > 0.5,
      uiAdaptationTriggered: ["moderate", "high", "critical"].includes(fatigueLevel),
      metrics: {
        filterChanges: Math.floor(Math.random() * 10),
        totalProductViews: Math.floor(Math.random() * 25),
        cartAddCount: Math.floor(Math.random() * 5),
        cartRemoveCount: Math.floor(Math.random() * 3),
      }
    });
  }
  
  await BehaviorSession.insertMany(sessions);
  console.log("Injected 50 sessions to store:", store.domain);
  process.exit(0);
}
run();
