import { Component, ElementRef, ViewChild, Inject, OnInit, AfterViewInit } from '@angular/core';
import { Form } from '@bpmn-io/form-js';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-usertask',
  imports: [],
  templateUrl: './usertask.html',
  styles: [':host { display: block; min-width: 500px; } ']
})
export class Usertask {
  @ViewChild('formContainer') formContainer!: ElementRef;
  formViewer: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any, // Contains schema and variables
    private dialogRef: MatDialogRef<Usertask>
  ) { }

  async ngAfterViewInit() {
    this.formViewer = new Form({
      container: this.formContainer.nativeElement
    });

    // data.schema is the JSON from Camunda
    // data.variables is the existing process data to pre-fill the form
    await this.formViewer.importSchema(this.data.schema, this.data.variables);

    this.formViewer.on('submit', (event: any) => {
      const submissionData = Object.keys(event.data).length > 0
        ? event.data
        : { taskAction: 'cancel' }; // Fallback
      // Close modal and return data to the parent component
      this.dialogRef.close(submissionData);
    });
  }
}
