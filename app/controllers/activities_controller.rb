class ActivitiesController < ApplicationController
  before_action :set_activity, only: [ :show, :update ]

  def index
    @activities = Activity.includes(:project).order(created_at: :desc).limit(50)
  end

  def show
  end

  def create
    @activity = Activity.new(activity_params)
    @activity.start_time = Time.current

    if @activity.save
      render json: { success: true, activity: @activity }
    else
      render json: { success: false, errors: @activity.errors.full_messages.join(", ") }, status: :unprocessable_entity
    end
  end

  def update
    if params[:stop_activity] == "true"
      @activity.end_time = Time.current

      if @activity.save
        render json: { success: true, activity: @activity, duration: @activity.duration }
      else
        render json: { success: false, errors: @activity.errors.full_messages.join(", ") }, status: :unprocessable_entity
      end
    else
      if @activity.update(activity_params)
        render json: { success: true, activity: @activity, duration: @activity.duration }
      else
        render json: { success: false, errors: @activity.errors.full_messages.join(", ") }, status: :unprocessable_entity
      end
    end
  end

  private

  def set_activity
    @activity = Activity.find(params[:id])
  end

  def activity_params
    params.require(:activity).permit(:name, :project_id)
  end
end
