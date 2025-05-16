// Check if a URL is already in use in an active pool
router.post('/check-url', async (req, res) => {
    try {
        const { contentUrl } = req.body;

        if (!contentUrl) {
            return res.status(400).json({ message: 'Content URL is required' });
        }

        // Find any active pool with the same URL
        const existingPool = await Pool.findOne({
            contentUrl,
            isActive: true,
            endTime: { $gt: Math.floor(Date.now() / 1000) } // Pool hasn't ended yet
        });

        return res.json({
            exists: !!existingPool,
            isActive: !!existingPool
        });
    } catch (error) {
        console.error('Error checking URL:', error);
        res.status(500).json({ message: 'Failed to check URL availability' });
    }
}); 