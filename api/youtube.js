// Server-side proxy for YouTube Data API v3 so YT_API_KEY stays strictly in Vercel Environment Variables.
const YT_CHANNEL_ID = process.env.YT_CHANNEL_ID || 'UCZ_WILDGewUrBMpKwfVME-w';

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const key = process.env.YT_API_KEY || '';
  if (!key) {
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    return res.status(200).end(JSON.stringify({ stats: null, playlists: [] }));
  }

  try {
    const [chRes, plRes] = await Promise.all([
      fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${encodeURIComponent(YT_CHANNEL_ID)}&key=${encodeURIComponent(key)}`),
      fetch(`https://www.googleapis.com/youtube/v3/playlists?part=snippet,contentDetails&channelId=${encodeURIComponent(YT_CHANNEL_ID)}&maxResults=50&key=${encodeURIComponent(key)}`)
    ]);
    const chData = chRes.ok ? await chRes.json() : {};
    const plData = plRes.ok ? await plRes.json() : {};
    const stats = (chData.items && chData.items[0] && chData.items[0].statistics) || null;
    const playlists = (plData.items || []).map((p) => {
      const th = (p.snippet && p.snippet.thumbnails) || {};
      const thumb = th.high || th.medium || th.default || {};
      return {
        id: p.id,
        title: (p.snippet && p.snippet.title) || 'Playlist',
        thumb: thumb.url || '',
        count: (p.contentDetails && p.contentDetails.itemCount) || 0
      };
    });
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
    return res.status(200).end(JSON.stringify({ stats, playlists }));
  } catch (e) {
    console.error('YouTube proxy error:', e);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).end(JSON.stringify({ stats: null, playlists: [] }));
  }
};
