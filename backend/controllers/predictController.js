import { scoreTransactionWithML, getModelMetadata } from '../services/mlService.js';

export async function predictFraud(req, res) {
  try {
    const txnData = req.body;
    if (!txnData || typeof txnData !== 'object') {
      return res.status(400).json({ error: 'Invalid transaction payload' });
    }

    const result = await scoreTransactionWithML(txnData);
    return res.json(result);
  } catch (error) {
    console.error('Error during fraud prediction:', error);
    return res.status(500).json({ error: 'Failed to predict fraud risk' });
  }
}

export function getModelMetrics(req, res) {
  try {
    const metadata = getModelMetadata();
    return res.json(metadata);
  } catch (error) {
    console.error('Error retrieving model metadata:', error);
    return res.status(500).json({ error: 'Failed to retrieve model metrics' });
  }
}
