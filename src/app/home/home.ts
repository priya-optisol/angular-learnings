import { Component, ViewChild, ElementRef } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { NgxUiLoaderService } from 'ngx-ui-loader';
@Component({
  selector: 'app-home',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  constructor(private toastr: ToastrService,
    private loader: NgxUiLoaderService, private http: HttpClient) {
  }
  selectedFileName!: string;
  uploadForm = new FormGroup({
    aadharNumber: new FormControl('', [Validators.required, Validators.pattern("^[0-9]*$")]),
    fileSource: new FormControl(null, [Validators.required])
  });

  onFileChange(event: any) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.selectedFileName = file.name; // Get the file name string
      this.uploadForm.patchValue({ fileSource: file });
    }
  }

  submit() {
    if (this.uploadForm.valid) {
      this.loader.start(); // Start the spinner
      const url = 'http://localhost:3000/students/start-kyc/';

      console.log('Form Data:', this.uploadForm.value);
      // To send to a server, use FormData
      const formData = new FormData();

      const variables = {
        aadharNumber: this.uploadForm.get('aadharNumber')?.value,
        uploadDate: new Date().toISOString(),
        bpmnProcessId: "kyc-update1"
      };
      formData.append('variables', JSON.stringify(variables));

      // 3. Add the File
      const fileToUpload = this.uploadForm.get('fileSource')?.value as unknown as File;
      if (fileToUpload && fileToUpload instanceof File) {
        formData.append('file', fileToUpload, fileToUpload.name);
      } else {
        console.error('No valid file selected');
        return;
      }

      this.http.post(url, formData)
        .subscribe({
          next: (res) => {
            this.loader.stop(); // Stop the spinner
            this.toastr.success('Data submitted successfully!', 'Success');
            // logic to merge and save data...
          },
          error: (err) => {
            this.loader.stop();
            this.toastr.error('Failed to save data', 'Major Error');
            console.error(err);
          }
        });

      this.uploadForm.reset();
      this.uploadForm.markAsPristine();
      this.uploadForm.markAsUntouched();
      this.selectedFileName = '';
      if (this.fileInput) {
        this.fileInput.nativeElement.value = '';
      }
      console.log('Form submitted! Check console for details.');
    }
  }
}
