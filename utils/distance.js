/**
 * Haversine formula to calculate distance between two coordinates
 * Returns distance in meters
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in meters
 */
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth's radius in meters
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Filter clusters within a radius of a given point
 * @param {Array} clusters - Array of cluster objects with latitude/longitude
 * @param {number} centerLat - Center latitude
 * @param {number} centerLon - Center longitude
 * @param {number} radiusMeters - Radius in meters
 * @returns {Array} Filtered clusters within radius
 */
function filterClustersInRadius(clusters, centerLat, centerLon, radiusMeters) {
  if (!clusters || clusters.length === 0) {
    return [];
  }
  
  return clusters.filter((cluster) => {
    const distance = haversineDistance(
      centerLat,
      centerLon,
      cluster.latitude,
      cluster.longitude
    );
    return distance <= radiusMeters;
  });
}

module.exports = {
  haversineDistance,
  filterClustersInRadius
};
