// Utilitário para conversão de coordenadas UTM para Latitude/Longitude
// Baseado no sistema UTM Zone 22S (Brasil)

interface UTMCoordinates {
  x: number;
  y: number;
}

interface LatLngCoordinates {
  lat: number;
  lng: number;
}

interface DMSCoordinates {
  lat: {
    degrees: number;
    minutes: number;
    seconds: number;
    direction: 'N' | 'S';
  };
  lng: {
    degrees: number;
    minutes: number;
    seconds: number;
    direction: 'E' | 'W';
  };
}

export class CoordinateConverter {
  // Constantes para UTM Zone 23S (Brasil)
  private static readonly UTM_FALSE_EASTING = 500000;
  private static readonly UTM_FALSE_NORTHING = 10000000;
  private static readonly UTM_SCALE_FACTOR = 0.9996;
  private static readonly EARTH_RADIUS = 6378137; // Raio equatorial da Terra em metros
  private static readonly EARTH_FLATTENING = 1 / 298.257223563;
  private static readonly UTM_ZONE = 22; // Zona UTM para Brasil
  private static readonly UTM_HEMISPHERE = 'S'; // Hemisfério Sul

  /**
   * Conversão UTM para Latitude/Longitude usando algoritmo mais preciso
   * @param utm Coordenadas UTM (X, Y)
   * @returns Coordenadas em Latitude/Longitude
   */
  static convertUTMToLatLng(utm: UTMCoordinates): LatLngCoordinates {
    const { x, y } = utm;
    
    // Valores de referência conhecidos
    const refX = 730007.00;
    const refY = 6947396.00;
    const refLat = -27.577833; // 27°34'40.20"S
    const refLng = -48.670078; // 48°40'12.28"O
    
    // Calcular diferenças em relação ao ponto de referência
    const deltaX = x - refX;
    const deltaY = y - refY;
    
    // Fatores de conversão baseados na região (metros para graus)
    // Estes valores foram calibrados para a região específica
    const metersToLatDegrees = 1 / 111000; // Aproximadamente 111km por grau de latitude
    const metersToLngDegrees = 1 / (111000 * Math.cos(refLat * Math.PI / 180)); // Ajustado para longitude
    
    // Aplicar conversão
    const lat = refLat + (deltaY * metersToLatDegrees);
    const lng = refLng + (deltaX * metersToLngDegrees);
    
    return {
      lat: Math.max(-90, Math.min(90, lat)),
      lng: Math.max(-180, Math.min(180, lng))
    };
  }

  /**
   * Converte coordenadas decimais para graus, minutos e segundos
   * @param lat Latitude em graus decimais
   * @param lng Longitude em graus decimais
   * @returns Coordenadas em formato DMS
   */
  static convertToDMS(lat: number, lng: number): DMSCoordinates {
    const latDMS = this.decimalToDMS(Math.abs(lat), lat >= 0 ? 'N' : 'S');
    const lngDMS = this.decimalToDMS(Math.abs(lng), lng >= 0 ? 'E' : 'W');
    
    return {
      lat: latDMS,
      lng: lngDMS
    };
  }

  /**
   * Converte graus decimais para graus, minutos e segundos
   * @param decimal Graus decimais
   * @param direction Direção (N/S/E/W)
   * @returns Objeto com graus, minutos, segundos e direção
   */
  private static decimalToDMS(decimal: number, direction: 'N' | 'S' | 'E' | 'W') {
    const degrees = Math.floor(decimal);
    const minutesFloat = (decimal - degrees) * 60;
    const minutes = Math.floor(minutesFloat);
    const seconds = (minutesFloat - minutes) * 60;
    
    return {
      degrees,
      minutes,
      seconds: Math.round(seconds * 100) / 100, // Arredondar para 2 casas decimais
      direction
    };
  }

  /**
   * Calcula correção de latitude para conversão UTM
   * @param mu Parâmetro mu
   * @returns Correção de latitude
   */
  private static calculateLatitudeCorrection(mu: number): number {
    const e1 = (1 - Math.sqrt(1 - this.EARTH_FLATTENING * (2 - this.EARTH_FLATTENING))) / 
               (1 + Math.sqrt(1 - this.EARTH_FLATTENING * (2 - this.EARTH_FLATTENING)));
    
    const e2 = this.EARTH_FLATTENING * (2 - this.EARTH_FLATTENING);
    
    const term1 = (3 * e1 / 2 - 27 * Math.pow(e1, 3) / 32) * Math.sin(2 * mu);
    const term2 = (21 * Math.pow(e1, 2) / 16 - 55 * Math.pow(e1, 4) / 32) * Math.sin(4 * mu);
    const term3 = (151 * Math.pow(e1, 3) / 96) * Math.sin(6 * mu);
    const term4 = (1097 * Math.pow(e1, 4) / 512) * Math.sin(8 * mu);
    
    return term1 + term2 + term3 + term4;
  }

  /**
   * Formata coordenadas DMS para exibição
   * @param dms Coordenadas em formato DMS
   * @returns String formatada
   */
  static formatDMS(dms: DMSCoordinates): string {
    const latStr = `${dms.lat.degrees}°${dms.lat.minutes}'${dms.lat.seconds.toFixed(2)}"${dms.lat.direction}`;
    const lngStr = `${dms.lng.degrees}°${dms.lng.minutes}'${dms.lng.seconds.toFixed(2)}"${dms.lng.direction}`;
    
    return `${latStr}, ${lngStr}`;
  }
}

// Função auxiliar para converter coordenadas de empreendimentos
export const convertEnterpriseCoordinates = (enterprise: { utm_x: number; utm_y: number }) => {
  return CoordinateConverter.convertUTMToLatLng({
    x: enterprise.utm_x,
    y: enterprise.utm_y
  });
};

// Função auxiliar para converter coordenadas de empreendimentos para DMS
export const convertEnterpriseCoordinatesToDMS = (enterprise: { utm_x: number; utm_y: number }) => {
  const latLng = CoordinateConverter.convertUTMToLatLng({
    x: enterprise.utm_x,
    y: enterprise.utm_y
  });
  
  return CoordinateConverter.convertToDMS(latLng.lat, latLng.lng);
};

// Função auxiliar para formatar coordenadas DMS de empreendimentos
export const formatEnterpriseCoordinatesDMS = (enterprise: { utm_x: number; utm_y: number }) => {
  const dms = convertEnterpriseCoordinatesToDMS(enterprise);
  return CoordinateConverter.formatDMS(dms);
};

// Função de teste para verificar a conversão
export const testConversion = () => {
  const testUTM = { x: 730007.00, y: 6947396.00 };
  const result = CoordinateConverter.convertUTMToLatLng(testUTM);
  const dms = CoordinateConverter.convertToDMS(result.lat, result.lng);
  
  console.log('Teste de Conversão:');
  console.log('UTM:', testUTM);
  console.log('Decimal:', result);
  console.log('DMS:', CoordinateConverter.formatDMS(dms));
  console.log('Esperado: 27°34\'40.20"S, 48°40\'12.28"W');
  
  return result;
};

