import type {Tune} from './engine';
export const presets:Record<string,Tune>={
 'Original':{boost:0,fuel:0,ignition:0,cooling:50,intake:false,exhaust:false,intercooler:false},
 'Stage 1':{boost:0.45,fuel:1,ignition:2,cooling:55,intake:false,exhaust:false,intercooler:false},
 'Stage 2':{boost:0.7,fuel:2,ignition:3,cooling:65,intake:true,exhaust:true,intercooler:true},
 'Stage 3':{boost:1.05,fuel:3,ignition:4,cooling:80,intake:true,exhaust:true,intercooler:true}
};
