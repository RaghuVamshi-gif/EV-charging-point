// Google Maps deep links use the public mapped point, with no API key.
export function validCoordinates(s){return Number.isFinite(s?.lat)&&Number.isFinite(s?.lon)&&Math.abs(s.lat)<=90&&Math.abs(s.lon)<=180}
export function googleMapsURL(station,fallback){const point=validCoordinates(station)?station:validCoordinates(fallback)?fallback:null;const query=point?point.lat+","+point.lon:String(station?.name||"EV charging station")+" India";return "https://www.google.com/maps/search/?"+new URLSearchParams({api:"1",query}).toString()}
