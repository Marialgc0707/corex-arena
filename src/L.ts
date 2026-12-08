import {useApp} from './store';
export const useL=()=>{const l=useApp(s=>s.lang);return (a:string,b:string)=>l==='es'?a:b};
