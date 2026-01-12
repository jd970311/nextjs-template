'use client';
import { Input } from '@heroui/input';
import { Button } from '@heroui/button';
import { Divider } from '@heroui/divider';
import { Select, SelectItem } from '@heroui/select';
import { useActionState } from 'react';
import { Form } from '@heroui/form';
import { useRouter } from 'next/navigation';
const animals = [
  { key: 'cat', label: 'Cat' },
  { key: 'dog', label: 'Dog' },
  { key: 'elephant', label: 'Elephant' },
  { key: 'lion', label: 'Lion' },
  { key: 'tiger', label: 'Tiger' },
  { key: 'giraffe', label: 'Giraffe' },
  { key: 'dolphin', label: 'Dolphin' },
  { key: 'penguin', label: 'Penguin' },
  { key: 'zebra', label: 'Zebra' },
  { key: 'shark', label: 'Shark' },
  { key: 'whale', label: 'Whale' },
  { key: 'otter', label: 'Otter' },
  { key: 'crocodile', label: 'Crocodile' },
];
const VenuePage = () => {
  const router = useRouter();
  const onSubmit = async (prevState: any, formData: FormData) => {
    const data = Object.fromEntries(formData);
    const response = await fetch('/api/venue', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    router.push('/venueList');
    return result;
  };
  const [state, formAction, isPending] = useActionState(onSubmit, null);
  return (
    <Form
      className="h-[calc(100vh-66px)]  mx-auto max-w-2xl"
      action={formAction}
    >
      <h1 className="text-2xl font-bold">add venue</h1>
      <Divider className="my-2" />
      <Input
        isRequired
        errorMessage="Please enter a Venue username"
        label="Venue Name"
        type="text"
        variant="bordered"
        className="my-2"
        name="name"
      />
      <Input
        isRequired
        errorMessage="Please enter a Venue Address"
        label="Venue Address"
        type="text"
        variant="bordered"
        className="my-2"
        name="address"
      />
      <Select
        isRequired
        errorMessage="Please select a state"
        className="my-2"
        label="state"
        placeholder="Select a state"
        variant="bordered"
        name="state"
      >
        {animals.map((animal) => (
          <SelectItem key={animal.key}>{animal.label}</SelectItem>
        ))}
      </Select>

      <Button color="primary" type="submit" isLoading={isPending}>
        Submit
      </Button>
    </Form>
  );
};

export default VenuePage;
