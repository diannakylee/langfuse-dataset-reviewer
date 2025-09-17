const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
const config = require('./config');

const app = express();
const PORT = config.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const hasValidCredentials = () => {
  return config.LANGFUSE_PUBLIC_KEY && 
         config.LANGFUSE_SECRET_KEY && 
         config.LANGFUSE_PUBLIC_KEY !== "pk_your_public_key_here" &&
         config.LANGFUSE_SECRET_KEY !== "sk_your_secret_key_here";
};

// Mock data generator function with dummy data
const generateMockData = () => {
  const mockDatasets = [
    {
      id: "dataset-1",
      name: "Product Identification Dataset",
      description: "Sample dataset for testing product identification from images",
      itemCount: 5,
      createdAt: "2024-01-15T10:00:00Z"
    }
  ];

  const mockItems = [
    {
      id: "dataset-1-item-1",
      datasetId: "dataset-1",
      input: JSON.stringify({
        room: "Office",
        image_urls: [{
          url: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&h=300&fit=crop",
          type: "primary"
        }]
      }),
      output: JSON.stringify({
        description: "Black office chair with armrests and wheels, appears to be in used condition",
        model_number: null,
        serial_number: null,
        brand: null,
        quantity: 1,
        confidence: "medium",
        _confidence_reason: "The image shows a black office chair with visible wear. The brand and model are not clearly identifiable from the image angle and lighting. The description accurately reflects what is visible, but specific product details cannot be determined with high confidence."
      }),
      expectedOutput: JSON.stringify({
        brand: "ErgoMax",
        quantity: 1,
        condition: "good",
        description: "Executive Office Chair with Lumbar Support",
        model_number: "EX-2000",
        serial_number: null
      }),
      metadata: {
        traceId: "abc123...",
        runAt: "2024-03-15 10:30:00",
        latency: "2.1s",
        cost: "$0.005"
      }
    },
    {
      id: "dataset-1-item-2",
      datasetId: "dataset-1",
      input: JSON.stringify({
        room: "Kitchen",
        image_urls: [{
          url: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=400&h=300&fit=crop",
          type: "primary"
        }]
      }),
      output: JSON.stringify({
        description: "Stainless steel kitchen appliance, appears to be a blender with multiple speed settings",
        model_number: "BL-500",
        serial_number: null,
        brand: "KitchenPro",
        quantity: 1,
        confidence: "high",
        _confidence_reason: "The image clearly shows a blender with visible branding and model information. The stainless steel construction and control panel are clearly visible, allowing for confident identification of the product type and basic specifications."
      }),
      expectedOutput: JSON.stringify({
        brand: "BlendMaster",
        quantity: 1,
        condition: "excellent",
        description: "Professional Grade Blender 1200W",
        model_number: "BM-1200",
        serial_number: null
      }),
      metadata: {
        traceId: "def456...",
        runAt: "2024-03-15 10:31:15",
        latency: "1.8s",
        cost: "$0.004"
      }
    },
    {
      id: "dataset-1-item-3",
      datasetId: "dataset-1",
      input: JSON.stringify({
        room: "Living Room",
        image_urls: [{
          url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop",
          type: "primary"
        }]
      }),
      output: JSON.stringify({
        description: "Wooden side table with single drawer, natural finish visible",
        model_number: null,
        serial_number: null,
        brand: "Unknown",
        quantity: 1,
        confidence: "low",
        _confidence_reason: "The image shows a wooden side table but the lighting and angle make it difficult to determine specific brand markings or model information. The general style and construction are visible but detailed identification is challenging."
      }),
      expectedOutput: JSON.stringify({
        brand: "WoodCraft",
        quantity: 1,
        condition: "good",
        description: "Solid Oak Nightstand with Drawer",
        model_number: "WC-NS-100",
        serial_number: null
      }),
      metadata: {
        traceId: "ghi789...",
        runAt: "2024-03-15 10:32:30",
        latency: "3.2s",
        cost: "$0.007"
      }
    },
    {
      id: "dataset-1-item-4",
      datasetId: "dataset-1",
      input: JSON.stringify({
        room: "Bedroom",
        image_urls: [{
          url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=300&fit=crop",
          type: "primary"
        }]
      }),
      output: JSON.stringify({
        description: "Green potted plant in decorative ceramic pot, appears to be a succulent variety",
        model_number: null,
        serial_number: null,
        brand: null,
        quantity: 1,
        confidence: "medium",
        _confidence_reason: "The image clearly shows a potted plant, but specific variety identification and pot manufacturer details are not definitively determinable from the image alone. The general description is accurate for what is visible."
      }),
      expectedOutput: JSON.stringify({
        brand: "PlantCo",
        quantity: 1,
        condition: "excellent",
        description: "Jade Plant in Ceramic Pot",
        model_number: null,
        serial_number: null
      }),
      metadata: {
        traceId: "jkl012...",
        runAt: "2024-03-15 10:33:45",
        latency: "1.5s",
        cost: "$0.003"
      }
    },
    {
      id: "dataset-1-item-5",
      datasetId: "dataset-1",
      input: JSON.stringify({
        room: "Study",
        image_urls: [
          {
            url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop",
            type: "primary"
          },
          {
            url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop&crop=focalpoint&fp-x=0.3&fp-y=0.3",
            type: "detail"
          }
        ]
      }),
      output: JSON.stringify({
        description: "Stack of hardcover books with visible titles, appears to be educational or reference materials",
        model_number: null,
        serial_number: null,
        brand: "Various Publishers",
        quantity: 5,
        confidence: "high",
        _confidence_reason: "The image clearly shows a stack of books with some titles visible. The count and general category can be determined, though specific ISBN numbers or detailed bibliographic information would require closer examination."
      }),
      expectedOutput: JSON.stringify({
        brand: "Academic Press",
        quantity: 4,
        condition: "good", 
        description: "Set of Computer Science Textbooks",
        model_number: null,
        serial_number: null
      }),
      metadata: {
        traceId: "mno345...",
        runAt: "2024-03-15 10:34:20",
        latency: "2.7s",
        cost: "$0.006"
      }
    }
  ];

  return { datasets: mockDatasets, items: mockItems };
};

// Integration Functions
async function pushToLangfuse(evaluation) {
  if (!hasValidCredentials()) {
    console.log('Skipping Langfuse - no valid credentials');
    return null;
  }

  try {
    const response = await axios.post(`${config.LANGFUSE_HOST}/api/public/evaluations`, {
      itemId: evaluation.itemId,
      comment: evaluation.comment,
      timestamp: evaluation.timestamp,
      evaluator: evaluation.evaluator,
      metadata: {
        source: 'manual-review-tool'
      }
    }, {
      headers: {
        'Authorization': `Bearer ${config.LANGFUSE_PUBLIC_KEY}:${config.LANGFUSE_SECRET_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Pushed to Langfuse:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error pushing to Langfuse:', error.response?.data || error.message);
    throw error;
  }
}

async function pushToGoogleSheets(evaluation) {
  if (!config.GOOGLE_SHEETS_API_KEY || !config.GOOGLE_SHEET_ID) {
    console.log('Skipping Google Sheets - no credentials configured');
    return null;
  }

  try {
    const range = 'Evaluations!A:F';
    const values = [[
      evaluation.itemId,
      evaluation.datasetId,
      evaluation.comment,
      evaluation.timestamp,
      evaluation.evaluator,
      new Date().toISOString()
    ]];

    const response = await axios.post(
      `https://sheets.googleapis.com/v4/spreadsheets/${config.GOOGLE_SHEET_ID}/values/${range}:append`,
      {
        values: values,
        majorDimension: 'ROWS'
      },
      {
        headers: {
          'Authorization': `Bearer ${config.GOOGLE_SHEETS_API_KEY}`,
          'Content-Type': 'application/json'
        },
        params: {
          valueInputOption: 'RAW'
        }
      }
    );

    console.log('✅ Pushed to Google Sheets:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error pushing to Google Sheets:', error.response?.data || error.message);
    throw error;
  }
}

async function pushToAirtable(evaluation) {
  if (!config.AIRTABLE_API_KEY || !config.AIRTABLE_BASE_ID) {
    console.log('Skipping Airtable - no credentials configured');
    return null;
  }

  try {
    const response = await axios.post(
      `https://api.airtable.com/v0/${config.AIRTABLE_BASE_ID}/Evaluations`,
      {
        records: [{
          fields: {
            'Item ID': evaluation.itemId,
            'Dataset ID': evaluation.datasetId,
            'Comment': evaluation.comment,
            'Timestamp': evaluation.timestamp,
            'Evaluator': evaluation.evaluator,
            'Created': new Date().toISOString()
          }
        }]
      },
      {
        headers: {
          'Authorization': `Bearer ${config.AIRTABLE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ Pushed to Airtable:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error pushing to Airtable:', error.response?.data || error.message);
    throw error;
  }
}

async function pushToSlack(evaluation) {
  if (!config.SLACK_WEBHOOK_URL) {
    console.log('Skipping Slack - no webhook configured');
    return null;
  }

  try {
    const message = {
      text: `New Evaluation Submitted`,
      blocks: [
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `*New Evaluation Submitted*\n*Item:* ${evaluation.itemId}\n*Dataset:* ${evaluation.datasetId}\n*Comment:* ${evaluation.comment}\n*Evaluator:* ${evaluation.evaluator}`
          }
        }
      ]
    };

    const response = await axios.post(config.SLACK_WEBHOOK_URL, message);
    console.log('✅ Sent Slack notification');
    return response.data;
  } catch (error) {
    console.error('❌ Error sending Slack notification:', error.message);
    throw error;
  }
}

// API Routes
app.get('/api/datasets', (req, res) => {
  try {
    const mockData = generateMockData();
    res.json({ data: mockData.datasets });
  } catch (error) {
    console.error('Error in /api/datasets:', error);
    res.status(500).json({ error: 'Failed to load datasets' });
  }
});

app.get('/api/datasets/:datasetId/items', (req, res) => {
  try {
    const { datasetId } = req.params;
    const mockData = generateMockData();
    const datasetItems = mockData.items.filter(item => item.datasetId === datasetId);
    res.json({ data: datasetItems });
  } catch (error) {
    console.error('Error in /api/datasets/:datasetId/items:', error);
    res.status(500).json({ error: 'Failed to load dataset items' });
  }
});

app.post('/api/evaluations', async (req, res) => {
  const evaluation = req.body;
  console.log('📝 Evaluation received:', evaluation);
  
  const results = {
    success: true,
    integrations: {}
  };

  // Push to all configured integrations in parallel
  const integrationPromises = [
    pushToLangfuse(evaluation).then(result => ({ service: 'langfuse', result, success: true })).catch(error => ({ service: 'langfuse', error: error.message, success: false })),
    pushToGoogleSheets(evaluation).then(result => ({ service: 'googlesheets', result, success: true })).catch(error => ({ service: 'googlesheets', error: error.message, success: false })),
    pushToAirtable(evaluation).then(result => ({ service: 'airtable', result, success: true })).catch(error => ({ service: 'airtable', error: error.message, success: false })),
    pushToSlack(evaluation).then(result => ({ service: 'slack', result, success: true })).catch(error => ({ service: 'slack', error: error.message, success: false }))
  ];

  try {
    const integrationResults = await Promise.allSettled(integrationPromises);
    
    integrationResults.forEach(promiseResult => {
      if (promiseResult.status === 'fulfilled') {
        const { service, success, result, error } = promiseResult.value;
        results.integrations[service] = { success, result, error };
      }
    });

    const successCount = Object.values(results.integrations).filter(r => r.success).length;
    const totalCount = Object.keys(results.integrations).length;
    console.log(`📊 Integration Summary: ${successCount}/${totalCount} successful`);

    res.json({
      success: true,
      message: `Evaluation saved - ${successCount}/${totalCount} integrations successful`,
      integrations: results.integrations
    });

  } catch (error) {
    console.error('❌ Error in evaluation processing:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing evaluation',
      error: error.message
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    mockMode: !hasValidCredentials(),
    timestamp: new Date().toISOString(),
    integrations: {
      langfuse: hasValidCredentials(),
      googlesheets: !!(config.GOOGLE_SHEETS_API_KEY && config.GOOGLE_SHEET_ID),
      airtable: !!(config.AIRTABLE_API_KEY && config.AIRTABLE_BASE_ID),
      slack: !!config.SLACK_WEBHOOK_URL
    }
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Mock mode: ${!hasValidCredentials()}`);
  console.log('💡 Keyboard shortcuts: ← → arrows to navigate, Tab to save');
  console.log('🔗 Configured integrations:');
  console.log('  - Langfuse:', hasValidCredentials() ? '✅' : '❌');
  console.log('  - Google Sheets:', (config.GOOGLE_SHEETS_API_KEY && config.GOOGLE_SHEET_ID) ? '✅' : '❌');
  console.log('  - Airtable:', (config.AIRTABLE_API_KEY && config.AIRTABLE_BASE_ID) ? '✅' : '❌');
  console.log('  - Slack:', config.SLACK_WEBHOOK_URL ? '✅' : '❌');
});