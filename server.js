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

// Mock data generator function
const generateMockData = () => {
  const mockDatasets = [
    {
      id: "dataset-1",
      name: "Item Describer Dataset",
      description: "Dataset containing item description tasks with images",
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
          url: "https://encircleairesearch.blob.core.windows.net/datasets/item-describer/sample13x10/3cd036df-abae-4fa8-869f-8da54f761fce/compressed?se=2026-08-05T21%3A42%3A15Z&sp=r&sv=2025-07-05&sr=b&sig=WGQwAlKLa/XqQf%2Bu5CBs9H/NVowrl4qZLc6ITQv8VX4%3D",
          type: "primary"
        }]
      }),
      output: JSON.stringify({
        description: "Office Chair - used condition with worn fabric and fraying on the back.",
        model_number: null,
        serial_number: null,
        brand: null,
        quantity: 1,
        confidence: "medium",
        _confidence_reason: "The item description states 'Office Chair - used condition with worn fabric and fraying on the back.' The image confirms that the chair is indeed used and shows visible signs of wear, such as the fraying fabric on the edges. However, there is no specific brand or model number information available and those fields are null in the JSON. The description generally aligns with the visible evidence, but the lack of identifiable brand information and specific model details results in a medium confidence rating. The assessment of condition appears accurate based on the wear depicted in the image."
      }),
      expectedOutput: JSON.stringify({
        brand: "Tempur-Pedic",
        quantity: 1,
        condition: "good",
        description: "Office Chair Memory Foam",
        model_number: null,
        serial_number: null
      }),
      metadata: {
        traceId: "48d6314d-4...",
        runAt: "2025-08-05 18:26:55",
        latency: "15.28s",
        cost: "$0.012652"
      }
    },
    {
      id: "dataset-1-item-2",
      datasetId: "dataset-1",
      input: JSON.stringify({
        room: "Restore Textiles - Airing",
        image_urls: [{
          url: "https://encircleairesearch.blob.core.windows.net/datasets/item-describer/sample13x10/0bf709c3-5205-49d7-8c66-34829cd863c3/compressed?se=2026-08-05T21%3A42%3A15Z&sp=r&sv=2025-07-05&sr=b&sig=Y41IfvCXd5AZ25gNGzEHUwDX7JFsF8Lj1LtIPKLX2AI%3D",
          type: "primary"
        }]
      }),
      output: JSON.stringify({
        description: "Floral Bed Sheet - A black bed sheet decorated with colorful floral patterns.",
        model_number: null,
        serial_number: null,
        brand: null,
        quantity: 1,
        confidence: "high",
        _confidence_reason: "The JSON description accurately reflects the image provided. The description specifies 'A black bed sheet decorated with colorful floral patterns,' which matches the visible elements of the bed sheet in the image, showing a dark background with vibrant floral designs. Since there are no discrepancies found between the JSON fields and the visual evidence, and all relevant aspects are covered adequately, a 'high' confidence rating is assigned."
      }),
      expectedOutput: JSON.stringify({
        brand: "Qsteheml",
        quantity: 1,
        condition: null,
        description: "Black Flower Blanket",
        model_number: null,
        serial_number: null
      }),
      metadata: {
        traceId: "52a7425e-3...",
        runAt: "2025-08-05 18:27:12",
        latency: "12.45s",
        cost: "$0.010234"
      }
    },
    {
      id: "dataset-1-item-3",
      datasetId: "dataset-1",
      input: JSON.stringify({
        room: "Storage Room",
        image_urls: [{
          url: "https://encircleairesearch.blob.core.windows.net/datasets/item-describer/sample13x10/55d9c400-545a-471c-a2ca-d0b246841384/compressed?se=2026-08-05T21%3A42%3A14Z&sp=r&sv=2025-07-05&sr=b&sig=kCuyHp0kMz2ZUNzXmEycK3vNHHa0FGoL0yUaH5SOvPo%3D",
          type: "primary"
        }]
      }),
      output: JSON.stringify({
        description: "Small Electronic Device - Like New condition, round with a transparent cover.",
        model_number: null,
        serial_number: null,
        brand: "Inferred",
        quantity: 1,
        confidence: "low",
        _confidence_reason: "The JSON description states 'brand': 'Inferred', indicating that the brand identification is not supported by visible evidence. The description is vague and does not accurately identify the item. The image depicts a round electronic device, which is identifiable but does not confirm any specific brand. There is no mention of technical data such as model or serial number, which further lowers the confidence rating due to lack of detail and clarity. Given the lack of specific identification and unsubstantiated brand assumption, a low confidence rating is appropriate."
      }),
      expectedOutput: JSON.stringify({
        brand: null,
        quantity: 1,
        condition: "good",
        description: "4\" Air Purifier",
        model_number: null,
        serial_number: null
      }),
      metadata: {
        traceId: "63b8536f-2...",
        runAt: "2025-08-05 18:28:03",
        latency: "18.92s",
        cost: "$0.015678"
      }
    },
    {
      id: "dataset-1-item-4",
      datasetId: "dataset-1",
      input: JSON.stringify({
        room: "Kitchen",
        image_urls: [{
          url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400",
          type: "primary"
        }]
      }),
      output: JSON.stringify({
        description: "Kitchen blender - black color, appears to be in working condition",
        model_number: "BL-1000",
        serial_number: null,
        brand: "KitchenAid",
        quantity: 1,
        confidence: "high",
        _confidence_reason: "Clear image showing a black kitchen blender with visible KitchenAid branding and model number."
      }),
      expectedOutput: JSON.stringify({
        brand: "Vitamix",
        quantity: 1,
        condition: "excellent",
        description: "High-performance blender",
        model_number: "A3500",
        serial_number: null
      }),
      metadata: {
        traceId: "74c9647g-4...",
        runAt: "2025-08-05 18:29:15",
        latency: "14.32s",
        cost: "$0.011567"
      }
    },
    {
      id: "dataset-1-item-5",
      datasetId: "dataset-1",
      input: JSON.stringify({
        room: "Bedroom",
        image_urls: [
          {
            url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400",
            type: "primary"
          },
          {
            url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80",
            type: "detail"
          }
        ]
      }),
      output: JSON.stringify({
        description: "Wooden bedside table with drawer, natural wood finish",
        model_number: null,
        serial_number: null,
        brand: "IKEA",
        quantity: 1,
        confidence: "medium",
        _confidence_reason: "Image shows a bedside table but brand identification is uncertain."
      }),
      expectedOutput: JSON.stringify({
        brand: "West Elm",
        quantity: 1,
        condition: "good", 
        description: "Mid-century modern nightstand",
        model_number: "MCM-NS-001",
        serial_number: null
      }),
      metadata: {
        traceId: "85d0758h-5...",
        runAt: "2025-08-05 18:30:22",
        latency: "16.78s",
        cost: "$0.013445"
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