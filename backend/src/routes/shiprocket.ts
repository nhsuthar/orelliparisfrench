import { Router } from 'express';
import { checkPincodeServiceability } from '../lib/shiprocket.js';

const router = Router();

router.get('/pincode', async (req, res) => {
  const pincode = String(req.query.pincode || '').trim();
  if (!pincode || pincode.length !== 6) {
    return res.status(400).json({ error: 'Valid 6-digit postal pincode required' });
  }
  const result = await checkPincodeServiceability(pincode);
  return res.json(result);
});

export default router;
