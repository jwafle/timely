class Activity < ApplicationRecord
  belongs_to :project, optional: true
  validates :name, presence: true
  validates :start_time, presence: true

  def duration
    return 0 unless end_time && start_time
    (end_time - start_time).to_i
  end
end
