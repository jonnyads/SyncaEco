import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, LayersControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Enterprise } from '../types/enterprise';
import { convertEnterpriseCoordinates } from '../../utils/coordinateConverter';
import { MapPin, Building, User, Calendar, Layers } from 'lucide-react';

// Fix para ícones do Leaflet no React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Componente para detectar mudanças de camada
function LayerChangeDetector({ onLayerChange }: { onLayerChange: (layerName: string) => void }) {
  const map = useMap();
  
  useEffect(() => {
    const handleLayerChange = () => {
      // Detectar qual camada está ativa
      const container = map.getContainer();
      const layerControl = container.querySelector('.leaflet-control-layers-list');
      if (layerControl) {
        const activeLayer = layerControl.querySelector('input[type="radio"]:checked');
        if (activeLayer) {
          const label = activeLayer.closest('label');
          if (label) {
            const layerName = label.textContent?.trim() || 'Mapa Padrão';
            onLayerChange(layerName);
          }
        }
      }
    };
    
    // Adicionar listener para mudanças de camada
    map.on('baselayerchange', handleLayerChange);
    
    return () => {
      map.off('baselayerchange', handleLayerChange);
    };
  }, [map, onLayerChange]);
  
  return null;
}

// Componente para ajustar o zoom do mapa baseado nos marcadores
function MapBounds({ enterprises }: { enterprises: Enterprise[] }) {
  const map = useMap();
  
  useEffect(() => {
    if (enterprises.length > 0) {
      const coordinates = enterprises.map(enterprise => 
        convertEnterpriseCoordinates(enterprise)
      );
      
      const bounds = L.latLngBounds(coordinates);
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [enterprises, map]);
  
  return null;
}

// Ícones personalizados para diferentes tipos de empreendimento
const getEnterpriseIcon = (type: string) => {
  const iconColor = {
    industrial: '#3B82F6',    // Azul
    commercial: '#10B981',     // Verde
    residential: '#F59E0B',    // Amarelo
    agricultural: '#84CC16',   // Verde claro
    mining: '#EF4444',         // Vermelho
    infrastructure: '#8B5CF6', // Roxo
    other: '#6B7280'          // Cinza
  }[type] || '#6B7280';

  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div style="
        background-color: ${iconColor};
        width: 30px;
        height: 30px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          transform: rotate(45deg);
          color: white;
          font-size: 12px;
          font-weight: bold;
        ">🏢</div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30]
  });
};

interface EnterpriseMapProps {
  enterprises: Enterprise[];
  onEnterpriseClick?: (enterprise: Enterprise) => void;
}

export default function EnterpriseMap({ enterprises, onEnterpriseClick }: EnterpriseMapProps) {
  const [mapCenter, setMapCenter] = useState<[number, number]>([-23.5505, -46.6333]); // São Paulo como centro padrão
  const [loading, setLoading] = useState(true);
  const [activeLayer, setActiveLayer] = useState<string>('Mapa Padrão');

  useEffect(() => {
    if (enterprises.length > 0) {
      // Calcular centro baseado nos empreendimentos
      const coordinates = enterprises.map(enterprise => 
        convertEnterpriseCoordinates(enterprise)
      );
      
      const avgLat = coordinates.reduce((sum, coord) => sum + coord.lat, 0) / coordinates.length;
      const avgLng = coordinates.reduce((sum, coord) => sum + coord.lng, 0) / coordinates.length;
      
      setMapCenter([avgLat, avgLng]);
    }
    setLoading(false);
  }, [enterprises]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96 bg-gray-100 rounded-lg">
        <div className="text-lg text-gray-600">Carregando mapa...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden shadow-lg relative">
      {/* Indicador de camada ativa */}
      <div className="absolute top-2 left-2 z-[1000] bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg border">
        <div className="flex items-center space-x-2">
          <Layers className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">{activeLayer}</span>
        </div>
      </div>
      
      <MapContainer
        center={mapCenter}
        zoom={10}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <LayersControl position="topright">
          {/* Camada Padrão - OpenStreetMap */}
          <LayersControl.BaseLayer checked name="Mapa Padrão">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          
          {/* Camada de Satélite - Google */}
          <LayersControl.BaseLayer name="Satélite">
            <TileLayer
              attribution='&copy; <a href="https://www.google.com/maps">Google Maps</a>'
              url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
            />
          </LayersControl.BaseLayer>
          
          {/* Camada Híbrida - Google */}
          <LayersControl.BaseLayer name="Híbrido">
            <TileLayer
              attribution='&copy; <a href="https://www.google.com/maps">Google Maps</a>'
              url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
            />
          </LayersControl.BaseLayer>
          
          {/* Camada Terreno - Google */}
          <LayersControl.BaseLayer name="Terreno">
            <TileLayer
              attribution='&copy; <a href="https://www.google.com/maps">Google Maps</a>'
              url="https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}"
            />
          </LayersControl.BaseLayer>
        </LayersControl>
        
        {/* Detector de mudança de camada */}
        <LayerChangeDetector onLayerChange={setActiveLayer} />
        
        {/* Ajustar bounds baseado nos marcadores */}
        <MapBounds enterprises={enterprises} />
        
        {/* Marcadores dos empreendimentos */}
        {enterprises.map((enterprise) => {
          const coordinates = convertEnterpriseCoordinates(enterprise);
          
          return (
            <Marker
              key={enterprise.id}
              position={[coordinates.lat, coordinates.lng]}
              icon={getEnterpriseIcon(enterprise.enterprise_type)}
              eventHandlers={{
                click: () => onEnterpriseClick?.(enterprise)
              }}
            >
              <Popup>
                <div className="p-2 min-w-[250px]">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <Building className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">
                        {enterprise.client?.name || 'Empreendimento'}
                      </h3>
                      
                      <div className="space-y-2 text-xs text-gray-600">
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-3 h-3" />
                          <span className="truncate">{enterprise.address}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Building className="w-3 h-3" />
                          <span className="capitalize">
                            {enterprise.enterprise_type === 'industrial' ? 'Industrial' :
                             enterprise.enterprise_type === 'commercial' ? 'Comercial' :
                             enterprise.enterprise_type === 'residential' ? 'Residencial' :
                             enterprise.enterprise_type === 'agricultural' ? 'Agrícola' :
                             enterprise.enterprise_type === 'mining' ? 'Mineração' :
                             enterprise.enterprise_type === 'infrastructure' ? 'Infraestrutura' :
                             'Outro'}
                          </span>
                        </div>
                        
                        {enterprise.client && (
                          <div className="flex items-center space-x-2">
                            <User className="w-3 h-3" />
                            <span>{enterprise.client.document}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-3 h-3" />
                          <span>
                            UTM: {enterprise.utm_x.toFixed(4)}, {enterprise.utm_y.toFixed(4)}
                          </span>
                        </div>
                      </div>
                      
                      {enterprise.activity_description && (
                        <div className="mt-3 pt-2 border-t border-gray-200">
                          <p className="text-xs text-gray-500 line-clamp-2">
                            {enterprise.activity_description}
                          </p>
                        </div>
                      )}
                      
                      {enterprise.licensing_quantity && enterprise.licensing_unit && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <div className="text-xs text-gray-500">
                            <span className="font-medium">Parâmetros:</span> {enterprise.licensing_quantity} {enterprise.licensing_unit}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
