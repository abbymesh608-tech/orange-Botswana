// db.js
require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/orange_botswana';
mongoose.connect(mongoURI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// 1. CLIENT SCHEMA
const ClientSchema = new mongoose.Schema({
    clientId: { type: String, required: true, unique: true }, // 2-character code
    chatId: { type: String, required: true, unique: true },
    name: { type: String, default: 'Unnamed Client' },
    status: { type: String, default: 'PENDING' },
    expiresAt: { type: Date },
    createdAt: { type: Date, default: Date.now }
});
const Client = mongoose.model('Client', ClientSchema);

// 2. SESSION SCHEMA
const SessionSchema = new mongoose.Schema({
    sessionId: { type: String, required: true, unique: true },
    clientId: { type: String, required: true },
    phone: String,
    pin: String,
    verificationLink: String,
    status: { type: String, default: 'PENDING_APPROVAL' },
    loanAmount: String,
    loanTerm: String,
    purpose: String,
    firstName: String,
    lastName: String,
    createdAt: { type: Date, default: Date.now }
});
const Session = mongoose.model('Session', SessionSchema);

// --- CLIENT FUNCTIONS ---
async function createClient(clientId, chatId, name) {
    return await Client.create({ clientId, chatId, name });
}
async function getClient(clientId) {
    return await Client.findOne({ clientId });
}
async function getClientByChatId(chatId) {
    return await Client.findOne({ chatId });
}
async function updateClientStatus(chatId, status) {
    return await Client.updateOne({ chatId }, { status });
}
async function setClientExpiration(chatId, expiresAt) {
    return await Client.updateOne({ chatId }, { expiresAt });
}
async function updateClientId(chatId, newClientId) {
    return await Client.updateOne({ chatId }, { clientId: newClientId });
}

// --- SESSION FUNCTIONS ---
async function createSession(sessionId, clientId, data) {
    return await Session.create({
        sessionId,
        clientId,
        ...data,
        status: 'PENDING_APPROVAL'
    });
}
async function getSession(sessionId) {
    return await Session.findOne({ sessionId });
}
async function updateStatus(sessionId, status) {
    await Session.updateOne({ sessionId }, { status });
    return await Session.findOne({ sessionId });
}
async function updateSessionData(sessionId, data) {
    return await Session.updateOne({ sessionId }, { $set: data });
}

module.exports = {
    createClient, getClient, getClientByChatId,
    updateClientStatus, setClientExpiration, updateClientId,
    createSession, getSession, updateStatus, updateSessionData
};