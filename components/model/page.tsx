import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from '@heroui/modal';
import { Button } from '@heroui/button';
import { forwardRef, useImperativeHandle } from 'react';
const DeleteModal = forwardRef(({ handleDeleteChild }: any, ref) => {
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
  useImperativeHandle(ref, () => {
    return {
      open: onOpen,
    };
  }, [onOpen]);
  // 删除
  const handleDeleteModal = () => {
    onClose();
    handleDeleteChild();
  };
  return (
    <>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">提示</ModalHeader>
              <ModalBody>
                <p>确定要删除吗？</p>
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  取消
                </Button>
                <Button color="primary" onPress={handleDeleteModal}>
                  确定
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
});
export default DeleteModal;
