import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from '@heroui/modal';
import { Input } from '@heroui/input';
import { Button } from '@heroui/button';
import { Form } from '@heroui/form';
import { useImperativeHandle, forwardRef, useEffect } from 'react';
import { useActionState } from 'react';
import { Select, SelectItem } from '@heroui/select';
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
const Model = forwardRef(({ rowData, fetchVenueListChild }: any, modelRef) => {
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
  //  修改数据提交事件
  const submitEvent = async (previousState: any, formData: any) => {
    const data = Object.fromEntries(formData);
    const response = await fetch(`/api/venueList`, {
      method: 'PUT',
      body: JSON.stringify({ id: rowData?.id, ...data }),
    });
    const result = await response.json();
    if (result.success) {
      onClose();
      fetchVenueListChild();
    }
  };
  const [state, formAction, isPending] = useActionState(submitEvent, null);

  useImperativeHandle(modelRef, () => ({
    open: onOpen,
  }));
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <ModalContent>
        <Form action={formAction}>
          <ModalHeader className="w-full">Modal Title</ModalHeader>
          <ModalBody className="w-full">
            <Input
              isRequired
              errorMessage="Please enter a Venue username"
              label="Venue Name"
              type="text"
              variant="bordered"
              className="my-2"
              name="name"
              defaultValue={rowData?.name}
            />
            <Input
              isRequired
              errorMessage="Please enter a Venue Address"
              label="Venue Address"
              type="text"
              variant="bordered"
              className="my-2"
              name="address"
              defaultValue={rowData?.address}
            />
            <Select
              isRequired
              errorMessage="Please select a state"
              className="my-2"
              label="state"
              placeholder="Select a state"
              variant="bordered"
              name="state"
              defaultSelectedKeys={[rowData?.state || '']}
            >
              {animals.map((animal) => (
                <SelectItem key={animal.key}>{animal.label}</SelectItem>
              ))}
            </Select>
          </ModalBody>
          <ModalFooter className="w-full">
            <Button onPress={onClose}>Close</Button>
            <Button type="submit" isLoading={isPending}>
              Save
            </Button>
          </ModalFooter>
        </Form>
      </ModalContent>
    </Modal>
  );
});
export default Model;
