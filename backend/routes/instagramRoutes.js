
const express = require('express');

const router = express.Router();

const GRAPH_API_VERSION = 'v26.0';
const GRAPH_URL = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

let cachedFeed = null;
let cacheExpiry = 0;

async function graphRequest(url, accessToken) {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || 'Instagram API request failed.'
    );
  }

  return data;
}

// Fetch carousel children
async function fetchCarouselChildren(postId, accessToken) {
  const fields =
    'id,media_type,media_url,thumbnail_url,permalink';

  const url = `${GRAPH_URL}/${postId}/children?fields=${fields}`;

  const data = await graphRequest(url, accessToken);

  return (data.data || []).map((child) => ({
    id: child.id,
    mediaType: child.media_type,
    mediaUrl: child.media_url || null,
    thumbnailUrl: child.thumbnail_url || null,
    permalink: child.permalink || null,
  }));
}

router.get('/feed', async (req, res) => {
  try {
    const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;

    if (!accessToken) {
      return res.status(500).json({
        success: false,
        message: 'Instagram access token is not configured.',
      });
    }

    // Return cached feed
    if (cachedFeed && Date.now() < cacheExpiry) {
      return res.json({
        success: true,
        ...cachedFeed,
        cached: true,
      });
    }

    // Find connected Instagram account
    const accountData = await graphRequest(
      `${GRAPH_URL}/me/assigned_instagram_accounts?fields=id,username`,
      accessToken
    );

    const account = accountData.data?.find(
      (item) => item.username?.toLowerCase() === 'the_friends.storee'
    );

    if (!account) {
      throw new Error('The Friends Store Instagram account was not found.');
    }

    // Fetch Instagram media
    const mediaFields =
      'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';

    const mediaData = await graphRequest(
      `${GRAPH_URL}/${account.id}/media?fields=${mediaFields}&limit=12`,
      accessToken
    );

    // Temporary diagnostic log: no access token is logged
    console.log(
      'Instagram raw media response:',
      JSON.stringify(mediaData.data, null, 2)
    );

    // Format posts
    const posts = await Promise.all(
      (mediaData.data || []).map(async (post) => {
        let children = [];

        // Fetch carousel slides
        if (post.media_type === 'CAROUSEL_ALBUM') {
          try {
            children = await fetchCarouselChildren(
              post.id,
              accessToken
            );
          } catch (error) {
            console.error(
              `Carousel fetch failed for ${post.id}:`,
              error.message
            );
          }
        }

        return {
          id: post.id,
          caption: post.caption || '',
          mediaType: post.media_type,
          mediaUrl: post.media_url || null,
          thumbnailUrl: post.thumbnail_url || null,
          permalink: post.permalink,
          timestamp: post.timestamp,
          children,
        };
      })
    );

    cachedFeed = {
      username: account.username,
      posts,
    };

    cacheExpiry = Date.now() + 5 * 60 * 1000;

    return res.json({
      success: true,
      ...cachedFeed,
      cached: false,
    });

  } catch (error) {
    console.error('Instagram feed error:', error.message);

    return res.status(502).json({
      success: false,
      message: 'Unable to load Instagram feed.',
    });
  }
});

module.exports = router;
