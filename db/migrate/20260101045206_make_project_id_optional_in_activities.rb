class MakeProjectIdOptionalInActivities < ActiveRecord::Migration[8.1]
  def change
    change_column_null :activities, :project_id, true
  end
end
