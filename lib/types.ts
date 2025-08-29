export type Doctor={id:number;name:string;specialty:string;city:string;modalities:string[];price_pyg:number;rating:number;tags:string[];info:string|null}
export type BookingInput={doctor_id:number;start_time:string;end_time:string;modality:'Presencial'|'Telemedicina';reason?:string;patient_name:string;patient_email:string}
