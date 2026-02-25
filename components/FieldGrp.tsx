import React from 'react'
import { Controller, FieldValues,Path,Control } from 'react-hook-form'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from './ui/input'
interface FormFieldProps<T extends FieldValues>{
  control:Control<T>;
  name:Path<T>;
  label:string;
  placeholder?:string;
  type?:'text'|'email'|'password';
}
const FieldGroup = ({control,name,label,placeholder,type="text"}:FormFieldProps<T>) => (
            <Controller
              name={name}
              control={control}
              render={({ field }) => (
                <Field>
                  <FieldLabel>
                    {label}
                  </FieldLabel>
                  <Input className='input'
                    {...field}
                    placeholder={placeholder}
                    type={type}
                  />
                 
                </Field>
              )}
            />
)
 

export default FieldGroup