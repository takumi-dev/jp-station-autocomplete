import { suggestStations } from 'jp-station-autocomplete';

console.log(suggestStations('ミタ', { prefecture: '東京都', limit: 5 }));
