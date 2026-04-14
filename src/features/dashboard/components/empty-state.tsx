import { Button } from "../../../components/ui/button";
import { StateMessage } from "../../../components/ui/state-message";

type EmptyStateProps = {
  isPetDialogOpen?: boolean;
  onAddPet?: () => void;
};

export function EmptyState({
  isPetDialogOpen = false,
  onAddPet,
}: EmptyStateProps) {
  return (
    <StateMessage
      title={
        isPetDialogOpen
          ? "先把宠物资料填好"
          : "先添加第一只宠物吧"
      }
      description={
        isPetDialogOpen
          ? "填好名字和头像后，就可以开始记录体重、查看变化趋势。"
          : "添加宠物后，这里会显示最近体重、变化趋势和历史记录。"
      }
      action={
        <Button onClick={onAddPet} tone="primary">
          {isPetDialogOpen ? "继续填写" : "添加宠物"}
        </Button>
      }
    />
  );
}
