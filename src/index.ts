import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Deployment record interface
interface DeploymentRecord {
  instanceId: string;
  model: string;
  skills: string[];
  telegramToken: string;
  status: 'deploying' | 'ready' | 'failed';
  createdAt: string;
}

// Deployment database (JSON file)
const DEPLOYMENTS_FILE = path.join(__dirname, '..', 'deployments.json');

// Ensure deployments file exists
function ensureDeploymentsFile() {
  if (!fs.existsSync(DEPLOYMENTS_FILE)) {
    fs.writeFileSync(DEPLOYMENTS_FILE, JSON.stringify([], null, 2));
  }
}

// Read deployments
function readDeployments(): DeploymentRecord[] {
  ensureDeploymentsFile();
  const data = fs.readFileSync(DEPLOYMENTS_FILE, 'utf-8');
  return JSON.parse(data);
}

// Write deployments
function writeDeployments(deployments: DeploymentRecord[]) {
  fs.writeFileSync(DEPLOYMENTS_FILE, JSON.stringify(deployments, null, 2));
}

// Available Ollama models (mock list)
const AVAILABLE_MODELS = [
  'ollama/qwen2.5:7b',
  'ollama/mistral:7b',
  'ollama/llama2:7b',
  'ollama/phi2:latest'
];

// Available skills (mock list)
const AVAILABLE_SKILLS = [
  'weather',
  'github',
  'stocks',
  'translation',
  'coding'
];

// POST /api/deploy
app.post('/api/deploy', (req, res) => {
  const { model, skills, telegramToken } = req.body;

  // Basic input validation
  if (!model || !skills || !telegramToken) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Validate model
  if (!AVAILABLE_MODELS.includes(model)) {
    return res.status(400).json({ error: 'Invalid model' });
  }

  // Validate skills
  const invalidSkills = skills.filter(skill => !AVAILABLE_SKILLS.includes(skill));
  if (invalidSkills.length > 0) {
    return res.status(400).json({ error: 'Invalid skills', invalidSkills });
  }

  // Create deployment record
  const deploymentRecord: DeploymentRecord = {
    instanceId: uuidv4(),
    model,
    skills,
    telegramToken: 'ENCRYPTED_' + telegramToken.slice(-4), // Mock encryption
    status: 'deploying',
    createdAt: new Date().toISOString()
  };

  // Save deployment record
  const deployments = readDeployments();
  deployments.push(deploymentRecord);
  writeDeployments(deployments);

  // Simulate server setup delay
  setTimeout(() => {
    // Update status to 'ready'
    const updatedDeployments = readDeployments().map(dep => 
      dep.instanceId === deploymentRecord.instanceId 
        ? { ...dep, status: 'ready' } 
        : dep
    );
    writeDeployments(updatedDeployments);
  }, Math.floor(Math.random() * 5000) + 5000); // 5-10 sec random delay

  // Return response
  res.status(201).json({
    instanceId: deploymentRecord.instanceId,
    status: 'deploying',
    url: `https://crabboil-${deploymentRecord.instanceId}.ai`
  });
});

// GET /api/deploy/:instanceId
app.get('/api/deploy/:instanceId', (req, res) => {
  const { instanceId } = req.params;
  const deployments = readDeployments();
  
  const deployment = deployments.find(d => d.instanceId === instanceId);
  
  if (!deployment) {
    return res.status(404).json({ error: 'Deployment not found' });
  }

  res.json({
    instanceId: deployment.instanceId,
    status: deployment.status,
    url: `https://crabboil-${deployment.instanceId}.ai`
  });
});

// GET /api/models
app.get('/api/models', (req, res) => {
  res.json(AVAILABLE_MODELS);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  ensureDeploymentsFile(); // Ensure file exists on startup
});