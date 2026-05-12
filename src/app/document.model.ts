export interface DocumentItem {
  _id: string;
  fileLocation: string;
  fileName: string;
  aadharNumber: string;
  bpmnProcessId: string;
  status: string;
  processInstanceId:string;
  usertask?: boolean;
  formId?: string;
  processDefinitionKey?:string;
  taskId?:string;
}

export interface ApiResponse {
  code: number;
  status: string;
  data: DocumentItem[]; // This is the Array(3) from your logs
}