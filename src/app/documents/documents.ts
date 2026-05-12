import { AfterViewInit, Component, Inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiResponse, DocumentItem } from '../document.model';
import { DataService } from '../api.service';
import { forkJoin, map } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { Usertask } from '../usertask/usertask';
import { MatDialog } from '@angular/material/dialog'
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon'
@Component({
  selector: 'app-documents',
  imports: [CommonModule,MatButtonModule,MatIconModule],
  templateUrl: './documents.html',
  styleUrl: './documents.css'
})
export class Documents implements OnInit {
  constructor(private dialog: MatDialog, private toastr: ToastrService, private loader: NgxUiLoaderService, private dataService: DataService) { }
  documents = signal<DocumentItem[]>([]);
  userTasks: any;
  obs$: any;
  form$: any;
  obsuserTask$: any;

  ngOnInit(): void {
    // this.fetchDocuments();
    // this.fetchUserTask();
    this.fetchData();
  }
  // fetchDocuments() {
  //   this.obs$ = this.dataService.getDocuments().subscribe({
  //     next: (response: ApiResponse) => {
  //       this.documents.set(response.data);
  //     },
  //     error: (err: Error) => {
  //       console.error('Upload failed', err);
  //     }
  //   })
  // }
  // fetchUserTask() {
  //   this.obsuserTask$ = this.dataService.getTasks().subscribe({
  //     next: (response: any) => {
  //       console.log(response, "response");
  //       this.userTasks(response);
  //     },
  //     error: (err: Error) => {
  //       console.error('Upload failed', err);
  //     }
  //   })
  // }
  fetchData() {
    this.loader.start();
    forkJoin({
      docsResponse: this.dataService.getDocuments(),
      tasksResponse: this.dataService.getTasks()
    }).subscribe({
      next: ({ docsResponse, tasksResponse }) => {
        this.loader.stop();

        const docs = docsResponse.data.map(doc => {
          const matchingTask = tasksResponse.find((task: any) =>
            task.processInstanceKey === doc.processInstanceId
          );

          return {
            ...doc,
            usertask: !!matchingTask,
            formId: matchingTask?.formId,
            taskId: matchingTask?.id,
            processDefinitionKey: matchingTask?.processDefinitionKey
          };
        });

        this.documents.set(docs);
        console.log('Both loaded!', { docsResponse, tasksResponse, docs });
      },
      error: (err) => {
        this.loader.stop();
        this.toastr.error('Failed to fetch data', 'Major Error');
        console.error('Error fetching data', err)
      }
    });
  }
  performAction(item: DocumentItem) {
    console.log(item);
    this.form$ = this.dataService.getFormSchema(item).subscribe({
      next: (response: any) => {
        const dialogRef = this.dialog.open(Usertask, {
          data: {
            schema: JSON.parse(response.schema),
            variables: response.variables // pass current task variables
          },
          width: '600px'
        });
        console.log(response);
        // 3. Handle the submission
        dialogRef.afterClosed().subscribe(formData => {
          console.log(formData);
          if (formData) {
            this.completeTask(item.taskId!, { "taskAction": "cancel" });
          }
        });
      },
      error: (err: Error) => {
        console.error('Upload failed', err);
      }
    })
  }
  completeTask(taskId: string, formData: any) {
    this.loader.start(); // Start the spinner
    const variablesArray = Object.keys(formData).map(key => ({
      name: key,
      value: JSON.stringify(formData[key]) // Use stringify for values to be safe
    }));

    const body = {
      variables: variablesArray
    };
    console.log(variablesArray,body,formData)
    this.dataService.completeTask(taskId, variablesArray).subscribe({
      next: () => {
        this.loader.stop();
        this.toastr.success('Task submitted successfully!', 'Done');

        // Refresh your task list so the completed task disappears
        this.fetchData();
      },
      error: (err: Error) => {
        this.loader.stop();
        this.toastr.error('Could not complete task', 'Error');
        console.error(err);
      }
    });
  }
}
