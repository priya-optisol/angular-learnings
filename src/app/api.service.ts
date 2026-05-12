import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { ApiResponse, DocumentItem } from './document.model';
import { Observable } from "rxjs";

@Injectable({
    providedIn: "root"
})
export class DataService {
    private http = inject(HttpClient);
    getDocuments(): Observable<ApiResponse> {
        return this.http.get<ApiResponse>('http://localhost:3000/students/get-kyc/');
    }
    getTasks(): Observable<any> {
        return this.http.post('/v1/tasks/search', {
            state: 'CREATED'
        });
    }
    getFormSchema(document: DocumentItem) {
        const formId = document.formId;
        const processDefinitionKey = document.processDefinitionKey;
        if (!formId) {
            throw new Error('Form ID is required');
        }
        // Local Camunda 8 Run URL
        const url = `/v1/forms/${formId}`;
        // Build params using HttpParams
        let params = new HttpParams();
        if (processDefinitionKey) {
            params = params.set('processDefinitionKey', processDefinitionKey);
        }

        return this.http.get<any>(url, { params });
    }
    completeTask(taskId: string, variables: any): Observable<any> {
        // Local Camunda 8 Tasklist URL
        const url = `/v1/tasks/${taskId}/complete`;

        // The API expects the data inside a 'variables' object
        return this.http.patch(url, { variables });
    }
}