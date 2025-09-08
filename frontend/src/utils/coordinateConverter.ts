// Utilitário para conversão de coordenadas UTM para Latitude/Longitude
// Baseado no sistema UTM Zone 23S (Brasil)

interface UTMCoordinates {
  x: number;
  y: number;
}

interface LatLngCoordinates {
  lat: number;
  lng: number;
}

export class CoordinateConverter {
  // Constantes para UTM Zone 23S (Brasil)
  private static readonly UTM_FALSE_EASTING = 500000;
  private static readonly UTM_FALSE_NORTHING = 10000000;
  private static readonly UTM_SCALE_FACTOR = 0.9996;
  private static readonly EARTH_RADIUS = 6378137; // Raio equatorial da Terra em metros
  private static readonly EARTH_FLATTENING = 1 / 298.257223563;

  /**
   * Método simplificado para conversão rápida (usado no sistema)
   * @param utm Coordenadas UTM (X, Y)
   * @returns Coordenadas em Latitude/Longitude
   */
  static convertUTMToLatLng(utm: UTMCoordinates): LatLngCoordinates {
    // Para o sistema de demonstração, vamos usar uma conversão simplificada
    // que funciona bem para a região do Brasil
    
    const { x, y } = utm;
    
    // Conversão baseada na região de São Paulo como referência
    // Em um sistema real, seria necessário implementar a conversão UTM completa
    
    const baseLat = -23.5505; // Latitude de São Paulo
    const baseLng = -46.6333; // Longitude de São Paulo
    const baseUtmX = 500000;   // X UTM de referência
    const baseUtmY = 7400000;  // Y UTM de referência
    
    // Conversão aproximada (1 grau ≈ 111km)
    const lat = baseLat + (y - baseUtmY) / 111000;
    const lng = baseLng + (x - baseUtmX) / (111000 * Math.cos(lat * Math.PI / 180));
    
    return {
      lat: Math.max(-90, Math.min(90, lat)),
      lng: Math.max(-180, Math.min(180, lng))
    };
  }
}

// Função auxiliar para converter coordenadas de empreendimentos
export const convertEnterpriseCoordinates = (enterprise: { utm_x: number; utm_y: number }) => {
  return CoordinateConverter.convertUTMToLatLng({
    x: enterprise.utm_x,
    y: enterprise.utm_y
  });
};

